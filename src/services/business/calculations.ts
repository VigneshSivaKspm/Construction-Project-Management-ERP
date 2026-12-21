import type {
  EstimateLineItem,
  RateAnalysisResource,
  ScheduleActivity,
  StockTransaction,
  WBSNode,
} from '@/types/erp'
import { addMoney, fromPaise, roundQty, sumMoney, toPaise } from '@/utils/format'

/* =========================================================
   COST ESTIMATION
========================================================= */
export function calcEstimateTotals(
  lines: EstimateLineItem[],
  overheadPct: number,
  contingencyPct: number,
  profitMarkupPct: number,
  taxPct: number
) {
  const lineTotals = lines.map((l) => {
    const unitCost = sumMoney([l.materialRate, l.labourRate, l.equipmentRate, l.subcontractRate])
    return Math.round(toPaise(unitCost) * l.quantity) / 100
  })
  const directCost = sumMoney(lineTotals)
  const overheadAmount = fromPaise(Math.round(toPaise(directCost) * (overheadPct / 100)))
  const contingencyAmount = fromPaise(Math.round(toPaise(directCost) * (contingencyPct / 100)))
  const baseForProfit = addMoney(directCost, addMoney(overheadAmount, contingencyAmount))
  const profitAmount = fromPaise(Math.round(toPaise(baseForProfit) * (profitMarkupPct / 100)))
  const subtotalBeforeTax = addMoney(baseForProfit, profitAmount)
  const taxAmount = fromPaise(Math.round(toPaise(subtotalBeforeTax) * (taxPct / 100)))
  const totalEstimate = addMoney(subtotalBeforeTax, taxAmount)
  const markupPct = baseForProfit > 0 ? (profitAmount / baseForProfit) * 100 : null
  const marginPct = subtotalBeforeTax > 0 ? (profitAmount / subtotalBeforeTax) * 100 : null

  return {
    directCost,
    overheadAmount,
    contingencyAmount,
    profitAmount,
    subtotalBeforeTax,
    taxAmount,
    totalEstimate,
    markupPct,
    marginPct,
  }
}

/* =========================================================
   RATE ANALYSIS
========================================================= */
export function calcRateAnalysis(
  resources: RateAnalysisResource[],
  outputQty: number,
  overheadPct: number,
  profitPct: number
) {
  let matPaise = 0
  let labPaise = 0
  let eqpPaise = 0
  let wastagePaise = 0

  for (const r of resources) {
    const base = Math.round(toPaise(r.rate) * r.quantity)
    const waste = Math.round(base * (r.wastagePct / 100))
    if (r.resourceType === 'Material') matPaise += base
    else if (r.resourceType === 'Labour') labPaise += base
    else eqpPaise += base
    wastagePaise += waste
  }

  const materialCost = fromPaise(matPaise)
  const labourCost = fromPaise(labPaise)
  const equipmentCost = fromPaise(eqpPaise)
  const wastageAmount = fromPaise(wastagePaise)
  const baseTotal = fromPaise(matPaise + labPaise + eqpPaise + wastagePaise)
  const overheadAmount = fromPaise(Math.round(toPaise(baseTotal) * (overheadPct / 100)))
  const withOverhead = addMoney(baseTotal, overheadAmount)
  const profitAmount = fromPaise(Math.round(toPaise(withOverhead) * (profitPct / 100)))
  const totalAnalysisCost = addMoney(withOverhead, profitAmount)
  const safeOut = outputQty > 0 ? outputQty : 1
  const unitRate = fromPaise(Math.round(toPaise(totalAnalysisCost) / safeOut))

  return {
    materialCost,
    labourCost,
    equipmentCost,
    wastageAmount,
    overheadAmount,
    profitAmount,
    totalAnalysisCost,
    unitRate,
  }
}

/* =========================================================
   BOQ & MEASUREMENTS
========================================================= */
export function calcBOQMetrics(item: {
  originalQty: number
  revisedQty: number
  unitRate: number
  executedQty: number
  certifiedQty: number
  billedQty: number
}) {
  const effectiveQty = item.revisedQty > 0 ? item.revisedQty : item.originalQty
  const contractAmount = fromPaise(Math.round(toPaise(item.unitRate) * effectiveQty))
  const remainingExecutable = roundQty(effectiveQty - item.executedQty)
  const remainingBillable = roundQty(item.certifiedQty - item.billedQty)
  const progressPct = effectiveQty > 0 ? roundQty((item.executedQty / effectiveQty) * 100, 1) : 0
  return {
    effectiveQty,
    contractAmount,
    remainingExecutable,
    remainingBillable,
    progressPct,
  }
}

export function calcMeasurementQty(
  method: 'Count' | 'Linear' | 'Area' | 'Volume' | 'Weight' | 'Manual',
  nos: number,
  length: number,
  breadth: number,
  height: number,
  deductions: number
): number {
  let gross = 0
  switch (method) {
    case 'Count':
      gross = nos
      break
    case 'Linear':
      gross = nos * length
      break
    case 'Area':
      gross = nos * length * breadth
      break
    case 'Volume':
      gross = nos * length * breadth * height
      break
    case 'Weight':
      gross = nos * length
      break
    case 'Manual':
    default:
      gross = nos
      break
  }
  return roundQty(Math.max(0, gross - (deductions || 0)), 3)
}

/* =========================================================
   WBS HIERARCHY & CYCLE CHECK
========================================================= */
export function wouldCreateWbsCycle(nodes: WBSNode[], nodeId: string, newParentId: string | null): boolean {
  if (!newParentId) return false
  if (nodeId === newParentId) return true
  const parentMap = new Map(nodes.map((n) => [n.id, n.parentId]))
  let cursor: string | null | undefined = newParentId
  const visited = new Set<string>([nodeId])
  while (cursor) {
    if (visited.has(cursor)) return true
    visited.add(cursor)
    cursor = parentMap.get(cursor) ?? null
  }
  return false
}

export function calcWbsWeightedProgress(nodes: WBSNode[], rootId: string): number {
  const children = nodes.filter((n) => n.parentId === rootId)
  if (children.length === 0) {
    return nodes.find((n) => n.id === rootId)?.progress ?? 0
  }
  const totalWeight = children.reduce((acc, c) => acc + Math.max(0, c.progressWeight || 1), 0)
  if (totalWeight <= 0) return 0
  const weighted = children.reduce((acc, c) => {
    const p = calcWbsWeightedProgress(nodes, c.id)
    return acc + p * Math.max(0, c.progressWeight || 1)
  }, 0)
  return roundQty(weighted / totalWeight, 1)
}

/* =========================================================
   SCHEDULE DEPENDENCY CYCLE CHECK & CPM
========================================================= */
export function hasScheduleCycle(activities: ScheduleActivity[]): boolean {
  const adj = new Map<string, string[]>()
  for (const a of activities) {
    for (const dep of a.dependencies ?? []) {
      const list = adj.get(dep.predecessorId) ?? []
      list.push(a.id)
      adj.set(dep.predecessorId, list)
    }
  }
  const state = new Map<string, number>() // 0=unvisited, 1=visiting, 2=done
  const dfs = (id: string): boolean => {
    state.set(id, 1)
    for (const next of adj.get(id) ?? []) {
      const s = state.get(next) ?? 0
      if (s === 1) return true
      if (s === 0 && dfs(next)) return true
    }
    state.set(id, 2)
    return false
  }
  for (const a of activities) {
    if ((state.get(a.id) ?? 0) === 0 && dfs(a.id)) return true
  }
  return false
}

export function calculateCriticalPath(activities: ScheduleActivity[]): Set<string> {
  if (activities.length === 0 || hasScheduleCycle(activities)) return new Set()
  const byId = new Map(activities.map((a) => [a.id, a]))
  const ef = new Map<string, number>()
  const es = new Map<string, number>()
  const visiting = new Set<string>()

  const getEF = (id: string): number => {
    if (ef.has(id)) return ef.get(id)!
    const act = byId.get(id)
    if (!act) return 0
    if (visiting.has(id)) return act.durationDays || 1
    visiting.add(id)
    let start = 0
    for (const dep of act.dependencies ?? []) {
      const pred = byId.get(dep.predecessorId)
      if (!pred) continue
      const predEF = getEF(pred.id)
      const predES = es.get(pred.id) ?? 0
      const dur = Math.max(1, act.durationDays || 1)
      let candidate = 0
      if (dep.type === 'FS') candidate = predEF + (dep.lagDays || 0)
      else if (dep.type === 'SS') candidate = predES + (dep.lagDays || 0)
      else if (dep.type === 'FF') candidate = predEF + (dep.lagDays || 0) - dur
      else candidate = predES + (dep.lagDays || 0) - dur
      if (candidate > start) start = candidate
    }
    visiting.delete(id)
    const dur = Math.max(1, act.durationDays || 1)
    es.set(id, start)
    ef.set(id, start + dur)
    return start + dur
  }

  let projectDuration = 0
  for (const a of activities) {
    const finish = getEF(a.id)
    if (finish > projectDuration) projectDuration = finish
  }

  const successors = new Map<string, { id: string; lagDays: number; type: string }[]>()
  for (const a of activities) {
    for (const dep of a.dependencies ?? []) {
      const list = successors.get(dep.predecessorId) ?? []
      list.push({ id: a.id, lagDays: dep.lagDays || 0, type: dep.type })
      successors.set(dep.predecessorId, list)
    }
  }

  const lf = new Map<string, number>()
  const ls = new Map<string, number>()

  const getLS = (id: string): number => {
    if (ls.has(id)) return ls.get(id)!
    const act = byId.get(id)
    if (!act) return projectDuration
    const dur = Math.max(1, act.durationDays || 1)
    let latestFinish = projectDuration
    for (const succ of successors.get(id) ?? []) {
      const sLS = getLS(succ.id)
      const sLF = lf.get(succ.id) ?? projectDuration
      let candidate = projectDuration
      if (succ.type === 'FS') candidate = sLS - succ.lagDays
      else if (succ.type === 'FF') candidate = sLF - succ.lagDays
      else if (succ.type === 'SS') candidate = sLS - succ.lagDays + dur
      else candidate = sLF - succ.lagDays + dur
      if (candidate < latestFinish) latestFinish = candidate
    }
    lf.set(id, latestFinish)
    ls.set(id, latestFinish - dur)
    return latestFinish - dur
  }

  const criticalIds = new Set<string>()
  for (const a of activities) {
    const earlyStart = es.get(a.id) ?? 0
    const lateStart = getLS(a.id)
    if (Math.abs(lateStart - earlyStart) <= 0.001) {
      criticalIds.add(a.id)
    }
  }
  return criticalIds
}

/* =========================================================
   INVENTORY: WEIGHTED AVERAGE VALUATION
========================================================= */
export interface StockSummary {
  materialId: string
  projectId: string
  siteId: string
  openingQty: number
  receivedQty: number
  returnedInQty: number
  transferredInQty: number
  issuedQty: number
  purchaseReturnQty: number
  transferredOutQty: number
  adjustmentNetQty: number
  closingQty: number
  avgUnitCost: number
  stockValue: number
}

export function deriveStockSummaries(txns: StockTransaction[]): StockSummary[] {
  const map = new Map<string, StockSummary>()
  // Sort chronologically for accurate weighted-average costing
  const sorted = [...txns].sort((a, b) => a.txnDate.localeCompare(b.txnDate) || a.createdAt.localeCompare(b.createdAt))

  for (const t of sorted) {
    if (t.txnType === 'CONSUMPTION_INFO') continue // Consumption never deducts stock again
    const key = `${t.materialId}::${t.projectId}::${t.siteId}`
    let s = map.get(key)
    if (!s) {
      s = {
        materialId: t.materialId,
        projectId: t.projectId,
        siteId: t.siteId,
        openingQty: 0,
        receivedQty: 0,
        returnedInQty: 0,
        transferredInQty: 0,
        issuedQty: 0,
        purchaseReturnQty: 0,
        transferredOutQty: 0,
        adjustmentNetQty: 0,
        closingQty: 0,
        avgUnitCost: t.unitCost,
        stockValue: 0,
      }
      map.set(key, s)
    }

    const q = Math.max(0, t.quantity)
    const isIn =
      t.txnType === 'OPENING' ||
      t.txnType === 'GRN_IN' ||
      t.txnType === 'RETURN_IN' ||
      t.txnType === 'TRANSFER_IN' ||
      t.txnType === 'ADJUSTMENT_IN'

    if (isIn) {
      const prevVal = Math.max(0, s.closingQty) * s.avgUnitCost
      const addVal = q * t.unitCost
      const newQty = roundQty(s.closingQty + q)
      s.avgUnitCost = newQty > 0 ? fromPaise(Math.round(toPaise((prevVal + addVal) / newQty))) : t.unitCost
      s.closingQty = newQty
      if (t.txnType === 'OPENING') s.openingQty = roundQty(s.openingQty + q)
      else if (t.txnType === 'GRN_IN') s.receivedQty = roundQty(s.receivedQty + q)
      else if (t.txnType === 'RETURN_IN') s.returnedInQty = roundQty(s.returnedInQty + q)
      else if (t.txnType === 'TRANSFER_IN') s.transferredInQty = roundQty(s.transferredInQty + q)
      else s.adjustmentNetQty = roundQty(s.adjustmentNetQty + q)
    } else {
      s.closingQty = roundQty(s.closingQty - q)
      if (t.txnType === 'ISSUE_OUT') s.issuedQty = roundQty(s.issuedQty + q)
      else if (t.txnType === 'PURCHASE_RETURN_OUT') s.purchaseReturnQty = roundQty(s.purchaseReturnQty + q)
      else if (t.txnType === 'TRANSFER_OUT') s.transferredOutQty = roundQty(s.transferredOutQty + q)
      else s.adjustmentNetQty = roundQty(s.adjustmentNetQty - q)
    }

    s.stockValue = fromPaise(Math.round(toPaise(s.avgUnitCost) * Math.max(0, s.closingQty)))
  }

  return Array.from(map.values())
}

/* =========================================================
   EARNED VALUE MANAGEMENT (EVM)
========================================================= */
export interface EVMMetrics {
  bac: number
  pv: number
  ev: number
  ac: number
  cv: number
  sv: number
  cpi: number | null
  spi: number | null
  eac: number | null
  etc: number | null
  vac: number | null
}

export function calcEVM(
  bac: number,
  plannedProgressPct: number,
  actualProgressPct: number,
  ac: number
): EVMMetrics {
  const pv = fromPaise(Math.round(toPaise(bac) * (Math.max(0, Math.min(100, plannedProgressPct)) / 100)))
  const ev = fromPaise(Math.round(toPaise(bac) * (Math.max(0, Math.min(100, actualProgressPct)) / 100)))
  const cv = addMoney(ev, -ac)
  const sv = addMoney(ev, -pv)
  const cpi = ac > 0 ? roundQty(ev / ac, 2) : null
  const spi = pv > 0 ? roundQty(ev / pv, 2) : null
  const eac = cpi && cpi > 0 ? fromPaise(Math.round(toPaise(bac) / cpi)) : null
  const etc = eac !== null ? Math.max(0, addMoney(eac, -ac)) : null
  const vac = eac !== null ? addMoney(bac, -eac) : null
  return { bac, pv, ev, ac, cv, sv, cpi, spi, eac, etc, vac }
}

/* =========================================================
   BILLING: RA BILL & CONTRACTOR BILL
========================================================= */
export function calcRABill(params: {
  previousCertifiedValue: number
  cumulativeCertifiedValue: number
  retentionPct: number
  advanceRecovery: number
  taxPct: number
  otherDeductions?: number
}) {
  const currentWorkValue = Math.max(0, addMoney(params.cumulativeCertifiedValue, -params.previousCertifiedValue))
  const retentionAmount = fromPaise(Math.round(toPaise(currentWorkValue) * (params.retentionPct / 100)))
  const taxAmount = fromPaise(Math.round(toPaise(currentWorkValue) * (params.taxPct / 100)))
  const other = params.otherDeductions || 0
  const netPayable = addMoney(
    addMoney(currentWorkValue, taxAmount),
    -(retentionAmount + params.advanceRecovery + other)
  )
  return {
    currentWorkValue,
    retentionAmount,
    taxAmount,
    netPayable: Math.max(0, netPayable),
  }
}

export function calcContractorBill(params: {
  currentGrossValue: number
  taxPct: number
  retentionPct: number
  advanceRecovery: number
  otherDeductions: number
}) {
  const taxAmount = fromPaise(Math.round(toPaise(params.currentGrossValue) * (params.taxPct / 100)))
  const retentionAmount = fromPaise(Math.round(toPaise(params.currentGrossValue) * (params.retentionPct / 100)))
  const netPayable = addMoney(
    addMoney(params.currentGrossValue, taxAmount),
    -(retentionAmount + params.advanceRecovery + params.otherDeductions)
  )
  return {
    taxAmount,
    retentionAmount,
    netPayable: Math.max(0, netPayable),
  }
}

/* =========================================================
   WORKFORCE: WAGES & PAYROLL
========================================================= */
export function calcLabourWage(params: {
  payableDays: number
  dailyWage: number
  overtimeHours: number
  overtimeRate: number
  allowances?: number
  deductions?: number
  advanceRecovery?: number
}) {
  const regularEarnings = fromPaise(Math.round(toPaise(params.dailyWage) * params.payableDays))
  const overtimeEarnings = fromPaise(Math.round(toPaise(params.overtimeRate) * params.overtimeHours))
  const allowances = params.allowances || 0
  const deductions = params.deductions || 0
  const advanceRecovery = params.advanceRecovery || 0
  const grossWages = sumMoney([regularEarnings, overtimeEarnings, allowances])
  const netPayable = Math.max(0, addMoney(grossWages, -(deductions + advanceRecovery)))
  return { regularEarnings, overtimeEarnings, grossWages, netPayable }
}

/* =========================================================
   PROFITABILITY & CASH FLOW
========================================================= */
export function calcProjectProfitability(params: {
  originalContractValue: number
  approvedVariations: number
  recognizedCost: number
  forecastFinalCost: number
}) {
  const revisedContractValue = addMoney(params.originalContractValue, params.approvedVariations)
  const forecastProfit = addMoney(revisedContractValue, -params.forecastFinalCost)
  const forecastMarginPct =
    revisedContractValue > 0 ? roundQty((forecastProfit / revisedContractValue) * 100, 1) : null
  const currentMarginAmount = addMoney(revisedContractValue, -params.recognizedCost)
  return {
    revisedContractValue,
    forecastProfit,
    forecastMarginPct,
    currentMarginAmount,
  }
}
