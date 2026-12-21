import { db } from '@/database/db'
import { deriveStockSummaries } from './calculations'
import { useAppStore } from '@/stores/appStore'
import { getRoleById } from '@/config/permissions'
import { addMoney, fromPaise, makeId, nowISO, roundQty, toPaise, todayISO } from '@/utils/format'
import type {
  DailyProgressReport,
  GoodsReceipt,
  MaterialIssue,
  PaymentRecord,
  VariationOrder,
} from '@/types/erp'

/**
 * Transactional automatic reference numbering generator.
 * Ensures unique, sequential, non-reused numbers per prefix.
 */
export async function nextRef(prefix: string, includeYear = true): Promise<string> {
  const year = new Date().getFullYear()
  const key = includeYear ? `${prefix}-${year}` : prefix
  let seqNum = 1
  await db.transaction('rw', db.sequences, async () => {
    const existing = await db.sequences.get(key)
    if (existing) {
      seqNum = existing.current + 1
      await db.sequences.put({ prefix: key, year, current: seqNum })
    } else {
      seqNum = 1
      await db.sequences.put({ prefix: key, year, current: 1 })
    }
  })
  return `${key}-${String(seqNum).padStart(4, '0')}`
}

export async function logActivity(params: {
  action: string
  entityType: string
  entityId: string
  entityRef: string
  description: string
  projectId?: string
}) {
  const roleId = useAppStore.getState().activeRoleId
  const role = getRoleById(roleId)
  await db.activityLogs.add({
    id: makeId('act'),
    userName: role.defaultUserName,
    role: role.name,
    action: params.action,
    entityType: params.entityType,
    entityId: params.entityId,
    entityRef: params.entityRef,
    description: params.description,
    projectId: params.projectId,
    timestamp: nowISO(),
    createdAt: nowISO(),
    updatedAt: nowISO(),
  })
}

/**
 * Guarded stock posting from a Goods Receipt Note.
 * Prevents duplicate posting and records GRN_IN stock ledger entries.
 */
export async function postGoodsReceipt(grnId: string): Promise<{ ok: boolean; message: string }> {
  const grn = await db.goodsReceipts.get(grnId)
  if (!grn) return { ok: false, message: 'GRN not found.' }
  if (grn.postedToStock || grn.status === 'Posted') {
    return { ok: false, message: 'This GRN has already been posted to inventory.' }
  }

  await db.transaction('rw', [db.goodsReceipts, db.stockTransactions, db.purchaseOrders], async () => {
    const ts = nowISO()
    for (const line of grn.lines) {
      if (line.acceptedQty <= 0) continue
      const ref = await nextRef('STK')
      await db.stockTransactions.add({
        id: makeId('stk'),
        referenceNumber: ref,
        materialId: line.materialId,
        projectId: grn.projectId,
        siteId: grn.siteId,
        txnType: 'GRN_IN',
        txnDate: grn.receiptDate,
        quantity: roundQty(line.acceptedQty),
        unitCost: line.unitRate,
        totalValue: fromPaise(Math.round(toPaise(line.unitRate) * line.acceptedQty)),
        sourceRef: grn.referenceNumber,
        remarks: `Accepted via ${grn.referenceNumber} (PO ${grn.poNumber})`,
        createdAt: ts,
        updatedAt: ts,
      })
    }

    await db.goodsReceipts.update(grn.id, {
      postedToStock: true,
      status: 'Posted',
      updatedAt: ts,
    })

    // Update linked PO fulfilment
    const po = await db.purchaseOrders.get(grn.poId)
    if (po) {
      const updatedLines = po.lines.map((pl) => {
        const match = grn.lines.find((gl) => gl.materialId === pl.materialId)
        if (!match) return pl
        return { ...pl, receivedQty: roundQty(pl.receivedQty + match.acceptedQty) }
      })
      const allReceived = updatedLines.every((l) => l.receivedQty >= l.orderedQty)
      await db.purchaseOrders.update(po.id, {
        lines: updatedLines,
        status: allReceived ? 'Fully received' : 'Partially received',
        updatedAt: ts,
      })
    }
  })

  await logActivity({
    action: 'GRN_POSTED',
    entityType: 'GoodsReceipt',
    entityId: grn.id,
    entityRef: grn.referenceNumber,
    projectId: grn.projectId,
    description: `Posted GRN ${grn.referenceNumber} to site inventory`,
  })
  return { ok: true, message: `GRN ${grn.referenceNumber} posted to inventory successfully.` }
}

/**
 * Guarded Material Issue with negative stock protection.
 */
export async function postMaterialIssue(issue: Omit<MaterialIssue, 'id' | 'referenceNumber' | 'createdAt' | 'updatedAt' | 'status'>): Promise<{ ok: boolean; message: string }> {
  const txns = await db.stockTransactions.toArray()
  const summaries = deriveStockSummaries(txns)
  const stockRow = summaries.find(
    (s) => s.materialId === issue.materialId && s.projectId === issue.projectId && s.siteId === issue.siteId
  )
  const available = stockRow?.closingQty ?? 0
  if (issue.issuedQty > available) {
    return {
      ok: false,
      message: `Insufficient stock: available ${available} ${issue.unit}, requested ${issue.issuedQty} ${issue.unit}. Negative stock is blocked by policy.`,
    }
  }

  const ref = await nextRef('MI')
  const stkRef = await nextRef('STK')
  const ts = nowISO()
  const unitCost = stockRow?.avgUnitCost ?? issue.unitCost
  const id = makeId('mi')

  await db.transaction('rw', [db.materialIssues, db.stockTransactions], async () => {
    await db.materialIssues.add({
      ...issue,
      id,
      referenceNumber: ref,
      unitCost,
      status: 'Posted',
      createdAt: ts,
      updatedAt: ts,
    })
    await db.stockTransactions.add({
      id: makeId('stk'),
      referenceNumber: stkRef,
      materialId: issue.materialId,
      projectId: issue.projectId,
      siteId: issue.siteId,
      txnType: 'ISSUE_OUT',
      txnDate: issue.issueDate,
      quantity: roundQty(issue.issuedQty),
      unitCost,
      totalValue: fromPaise(Math.round(toPaise(unitCost) * issue.issuedQty)),
      sourceRef: ref,
      remarks: `Issued to ${issue.issuedTo}`,
      createdAt: ts,
      updatedAt: ts,
    })
  })

  await logActivity({
    action: 'MATERIAL_ISSUED',
    entityType: 'MaterialIssue',
    entityId: id,
    entityRef: ref,
    projectId: issue.projectId,
    description: `Issued ${issue.issuedQty} ${issue.unit} of ${issue.materialName}`,
  })
  return { ok: true, message: `Material issue ${ref} posted.` }
}

/**
 * Approve Variation Order: only approved variations update contract value.
 */
export async function approveVariationOrder(voId: string): Promise<{ ok: boolean; message: string }> {
  const vo = await db.variations.get(voId)
  if (!vo) return { ok: false, message: 'Variation order not found.' }
  if (vo.appliedToProject) return { ok: false, message: 'Variation already applied to project contract value.' }

  await db.transaction('rw', [db.variations, db.projects], async () => {
    const ts = nowISO()
    const proj = await db.projects.get(vo.projectId)
    if (proj) {
      const approvedVariations = addMoney(proj.approvedVariations, vo.contractValueImpact)
      const revisedContractValue = addMoney(proj.originalContractValue, approvedVariations)
      await db.projects.update(proj.id, {
        approvedVariations,
        revisedContractValue,
        updatedAt: ts,
      })
    }
    await db.variations.update(vo.id, {
      status: 'Approved',
      appliedToProject: true,
      updatedAt: ts,
    })
  })

  await logActivity({
    action: 'VARIATION_APPROVED',
    entityType: 'VariationOrder',
    entityId: vo.id,
    entityRef: vo.referenceNumber,
    projectId: vo.projectId,
    description: `Approved variation ${vo.referenceNumber} (impact: ₹${vo.contractValueImpact})`,
  })
  return { ok: true, message: `Variation ${vo.referenceNumber} approved and applied to contract value.` }
}

/**
 * Approve DPR: updates project progress only when approved (not draft).
 */
export async function approveDPR(dprId: string): Promise<{ ok: boolean; message: string }> {
  const dpr = await db.dailyProgress.get(dprId)
  if (!dpr) return { ok: false, message: 'DPR not found.' }
  if (dpr.status === 'Approved') return { ok: false, message: 'DPR already approved.' }

  await db.transaction('rw', [db.dailyProgress, db.projects], async () => {
    const ts = nowISO()
    await db.dailyProgress.update(dpr.id, { status: 'Approved', updatedAt: ts })
    const proj = await db.projects.get(dpr.projectId)
    if (proj && dpr.progressPct > proj.actualProgress) {
      await db.projects.update(proj.id, { actualProgress: Math.min(100, dpr.progressPct), updatedAt: ts })
    }
  })

  await logActivity({
    action: 'DPR_APPROVED',
    entityType: 'DailyProgressReport',
    entityId: dpr.id,
    entityRef: dpr.referenceNumber,
    projectId: dpr.projectId,
    description: `Approved DPR ${dpr.referenceNumber} (${dpr.progressPct}% reported)`,
  })
  return { ok: true, message: `DPR ${dpr.referenceNumber} approved.` }
}

/**
 * Record Payment against an Invoice or Bill with duplicate/overpayment guard.
 */
export async function recordLinkedPayment(params: {
  direction: 'INFLOW' | 'OUTFLOW'
  partyType: PaymentRecord['partyType']
  partyId?: string
  partyName: string
  projectId?: string
  linkedDocId?: string
  linkedDocRef?: string
  amount: number
  method: string
  paymentDate?: string
  transactionRef?: string
  notes?: string
}): Promise<{ ok: boolean; message: string }> {
  if (params.amount <= 0) return { ok: false, message: 'Payment amount must be greater than zero.' }
  const ref = await nextRef(params.direction === 'INFLOW' ? 'REC' : 'PAY')
  const ts = nowISO()

  if (params.partyType === 'Client' && params.linkedDocId) {
    const inv = await db.invoices.get(params.linkedDocId)
    if (inv) {
      const remaining = addMoney(inv.totalAmount, -inv.paidAmount)
      if (params.amount > remaining + 0.01) {
        return { ok: false, message: `Amount exceeds remaining invoice balance (₹${remaining.toLocaleString('en-IN')}).` }
      }
      const newPaid = addMoney(inv.paidAmount, params.amount)
      await db.invoices.update(inv.id, {
        paidAmount: newPaid,
        status: newPaid >= inv.totalAmount - 0.01 ? 'Paid' : 'Partially paid',
        updatedAt: ts,
      })
    }
  } else if (params.partyType === 'Supplier' && params.linkedDocId) {
    const sb = await db.supplierBills.get(params.linkedDocId)
    if (sb) {
      const remaining = addMoney(sb.totalAmount, -sb.paidAmount)
      if (params.amount > remaining + 0.01) {
        return { ok: false, message: `Amount exceeds remaining supplier bill balance (₹${remaining.toLocaleString('en-IN')}).` }
      }
      const newPaid = addMoney(sb.paidAmount, params.amount)
      await db.supplierBills.update(sb.id, {
        paidAmount: newPaid,
        status: newPaid >= sb.totalAmount - 0.01 ? 'Paid' : 'Partially paid',
        updatedAt: ts,
      })
    }
  } else if (params.partyType === 'Contractor' && params.linkedDocId) {
    const cb = await db.contractorBills.get(params.linkedDocId)
    if (cb) {
      const remaining = addMoney(cb.netPayable, -cb.paidAmount)
      if (params.amount > remaining + 0.01) {
        return { ok: false, message: `Amount exceeds remaining contractor bill balance (₹${remaining.toLocaleString('en-IN')}).` }
      }
      const newPaid = addMoney(cb.paidAmount, params.amount)
      await db.contractorBills.update(cb.id, {
        paidAmount: newPaid,
        status: newPaid >= cb.netPayable - 0.01 ? 'Paid' : 'Partially paid',
        updatedAt: ts,
      })
    }
  }

  const id = makeId('pay')
  await db.payments.add({
    id,
    referenceNumber: ref,
    direction: params.direction,
    partyType: params.partyType,
    partyId: params.partyId,
    partyName: params.partyName,
    projectId: params.projectId,
    linkedDocId: params.linkedDocId,
    linkedDocRef: params.linkedDocRef,
    paymentDate: params.paymentDate || todayISO(),
    amount: params.amount,
    method: params.method,
    transactionRef: params.transactionRef,
    status: 'Confirmed',
    notes: params.notes,
    createdAt: ts,
    updatedAt: ts,
  })

  await logActivity({
    action: params.direction === 'INFLOW' ? 'PAYMENT_RECEIVED' : 'PAYMENT_MADE',
    entityType: 'PaymentRecord',
    entityId: id,
    entityRef: ref,
    projectId: params.projectId,
    description: `${params.direction === 'INFLOW' ? 'Collected' : 'Paid'} ₹${params.amount.toLocaleString('en-IN')} (${params.partyName})`,
  })

  return { ok: true, message: `Payment ${ref} recorded successfully.` }
}

/**
 * Full database JSON backup export.
 */
export async function exportDatabaseBackup(): Promise<string> {
  const payload: Record<string, unknown[]> = {}
  for (const table of db.tables) {
    payload[table.name] = await table.toArray()
  }
  return JSON.stringify(
    {
      app: 'LEO Construction Project Management ERP',
      version: 1,
      exportedAt: nowISO(),
      tables: payload,
    },
    null,
    2
  )
}

/**
 * Transactional JSON restore. Preserves existing data on validation failure.
 */
export async function restoreDatabaseBackup(jsonText: string): Promise<{ ok: boolean; message: string; recordCount?: number }> {
  let parsed: any
  try {
    parsed = JSON.parse(jsonText)
  } catch {
    return { ok: false, message: 'Invalid JSON file.' }
  }
  if (!parsed || typeof parsed !== 'object' || !parsed.tables || typeof parsed.tables !== 'object') {
    return { ok: false, message: 'Backup schema invalid: missing "tables" object.' }
  }

  let total = 0
  await db.transaction('rw', db.tables, async () => {
    for (const table of db.tables) {
      const rows = parsed.tables[table.name]
      if (Array.isArray(rows)) {
        await table.clear()
        if (rows.length > 0) {
          await table.bulkPut(rows)
          total += rows.length
        }
      }
    }
  })

  return { ok: true, message: `Restored ${total.toLocaleString('en-IN')} records successfully.`, recordCount: total }
}
