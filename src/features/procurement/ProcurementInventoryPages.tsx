import { useMemo } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { PackageCheck } from 'lucide-react'
import { toast } from 'sonner'
import { db } from '@/database/db'
import { CrudModulePage } from '@/components/common/CrudModulePage'
import { PageHeader } from '@/components/common/PageHeader'
import { KpiCard } from '@/components/common/KpiCard'
import { DataTable } from '@/components/tables/DataTable'
import { StatusBadge } from '@/components/common/StatusBadge'
import { MATERIAL_CATEGORIES, MEASUREMENT_UNITS, TAMIL_NADU_CITIES } from '@/config/constants'
import { deriveStockSummaries } from '@/services/business/calculations'
import { postGoodsReceipt } from '@/services/business/erpService'
import { formatINR, formatINRCompact, roundQty, sumMoney } from '@/utils/format'
import type { ColumnDef } from '@tanstack/react-table'

export function SuppliersPage() {
  return (
    <CrudModulePage
      title="Suppliers & Vendors"
      subtitle="Construction material supplier directory with terms, lead times, and performance rating"
      table={db.suppliers}
      entityType="Supplier"
      refPrefix="SUP"
      columns={[
        { key: 'referenceNumber', header: 'ID', type: 'mono' },
        { key: 'name', header: 'Supplier Name' },
        { key: 'category', header: 'Category' },
        { key: 'contactPerson', header: 'Contact' },
        { key: 'mobile', header: 'Mobile' },
        { key: 'city', header: 'City' },
        { key: 'leadTimeDays', header: 'Lead (d)', type: 'number' },
        { key: 'rating', header: 'Rating', type: 'number' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'name', label: 'Supplier Name', type: 'text', required: true },
        { name: 'companyName', label: 'Company Name', type: 'text' },
        { name: 'category', label: 'Material Category', type: 'select', options: MATERIAL_CATEGORIES, required: true },
        { name: 'contactPerson', label: 'Contact Person', type: 'text', required: true },
        { name: 'mobile', label: 'Mobile', type: 'text', required: true },
        { name: 'email', label: 'Email', type: 'text' },
        { name: 'city', label: 'City', type: 'select', options: TAMIL_NADU_CITIES },
        { name: 'paymentTerms', label: 'Payment Terms', type: 'text', defaultValue: 'Net 30 days' },
        { name: 'leadTimeDays', label: 'Lead Time (Days)', type: 'number', defaultValue: 4 },
        { name: 'rating', label: 'Rating (1-5)', type: 'number', defaultValue: 4.2 },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive', 'Blocked'], defaultValue: 'Active' },
      ]}
    />
  )
}

export function RequisitionsPage() {
  return (
    <CrudModulePage
      title="Purchase Requisitions (PR)"
      subtitle="Site material requests routed through procurement approval"
      table={db.requisitions}
      entityType="Requisition"
      refPrefix="PR"
      kpiCards={(rows) => [
        { label: 'Total PRs', value: rows.length },
        { label: 'Pending Approval', value: rows.filter((r) => r.status === 'Submitted' || r.status === 'Under review').length, tone: 'warning' },
        { label: 'Approved', value: rows.filter((r) => r.status === 'Approved').length, tone: 'info' },
        { label: 'Est. Value', value: formatINRCompact(sumMoney(rows.map((r) => r.estimatedAmount))), tone: 'accent' },
      ]}
      columns={[
        { key: 'referenceNumber', header: 'PR #', type: 'mono' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'requestedBy', header: 'Requested By' },
        { key: 'requestDate', header: 'Request Date', type: 'date' },
        { key: 'requiredDate', header: 'Required By', type: 'date' },
        { key: 'estimatedAmount', header: 'Est. Amount', type: 'currency' },
        { key: 'priority', header: 'Priority', type: 'status' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'requestedBy', label: 'Requested By', type: 'text', required: true },
        { name: 'requestDate', label: 'Request Date', type: 'date', required: true },
        { name: 'requiredDate', label: 'Required Date', type: 'date', required: true },
        { name: 'estimatedAmount', label: 'Estimated Amount (₹)', type: 'number', required: true },
        { name: 'priority', label: 'Priority', type: 'select', options: ['Low', 'Medium', 'High', 'Critical'], defaultValue: 'Medium' },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Submitted', 'Under review', 'Approved', 'Partially ordered', 'Fully ordered', 'Rejected', 'Cancelled'], defaultValue: 'Submitted' },
        { name: 'notes', label: 'Purpose / Notes', type: 'textarea' },
      ]}
    />
  )
}

export function RFQPage() {
  return (
    <CrudModulePage
      title="Requests for Quotation (RFQ)"
      subtitle="Issue material enquiries to multiple suppliers for comparative bidding"
      table={db.rfqs}
      entityType="RFQ"
      refPrefix="RFQ"
      columns={[
        { key: 'referenceNumber', header: 'RFQ #', type: 'mono' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'title', header: 'Title' },
        { key: 'issueDate', header: 'Issue Date', type: 'date' },
        { key: 'deadlineDate', header: 'Deadline', type: 'date' },
        { key: 'estimatedValue', header: 'Est. Value', type: 'currency' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'title', label: 'RFQ Title', type: 'text', required: true },
        { name: 'issueDate', label: 'Issue Date', type: 'date', required: true },
        { name: 'deadlineDate', label: 'Deadline', type: 'date', required: true },
        { name: 'estimatedValue', label: 'Est. Value (₹)', type: 'number' },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Issued', 'Quotes received', 'Evaluated', 'Awarded', 'Closed'], defaultValue: 'Draft' },
      ]}
    />
  )
}

export function SupplierQuotationsPage({ title = 'Supplier Quotations & Comparison' }: { title?: string }) {
  return (
    <CrudModulePage
      title={title}
      subtitle="Compare landed costs (base - discount + tax + freight), lead times, and selection rationale"
      table={db.supplierQuotations}
      entityType="SupplierQuotation"
      refPrefix="SQ"
      columns={[
        { key: 'referenceNumber', header: 'SQ #', type: 'mono' },
        { key: 'supplierId', header: 'Supplier', type: 'supplier' },
        { key: 'materialSummary', header: 'Material' },
        { key: 'baseAmount', header: 'Base', type: 'currency' },
        { key: 'freightAmount', header: 'Freight', type: 'currency' },
        { key: 'totalLandedCost', header: 'Landed Cost', type: 'currency' },
        { key: 'leadTimeDays', header: 'Lead (d)', type: 'number' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'supplierId', label: 'Supplier', type: 'supplier', required: true },
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'materialSummary', label: 'Material Summary', type: 'text', required: true },
        { name: 'quotationDate', label: 'Date', type: 'date', required: true },
        { name: 'baseAmount', label: 'Base Amount (₹)', type: 'number', required: true },
        { name: 'taxAmount', label: 'Tax (₹)', type: 'number' },
        { name: 'freightAmount', label: 'Freight (₹)', type: 'number' },
        { name: 'totalLandedCost', label: 'Total Landed Cost (₹)', type: 'number', required: true },
        { name: 'leadTimeDays', label: 'Lead Time (Days)', type: 'number' },
        { name: 'selectionReason', label: 'Selection Rationale', type: 'textarea' },
        { name: 'status', label: 'Status', type: 'select', options: ['Received', 'Under comparison', 'Selected', 'Rejected'], defaultValue: 'Received' },
      ]}
    />
  )
}

export function PurchaseOrdersPage() {
  return (
    <CrudModulePage
      title="Purchase Orders (PO)"
      subtitle="Approved POs represent committed procurement cost. Physical stock increases only when a GRN is posted."
      table={db.purchaseOrders}
      entityType="PurchaseOrder"
      refPrefix="PO"
      kpiCards={(rows) => [
        { label: 'Total POs', value: rows.length },
        { label: 'Total Order Value', value: formatINRCompact(sumMoney(rows.map((r) => r.totalAmount))), tone: 'accent' },
        { label: 'Open Deliveries', value: rows.filter((r) => r.status === 'Approved' || r.status === 'Partially received').length, tone: 'warning' },
        { label: 'Fully Received', value: rows.filter((r) => r.status === 'Fully received').length, tone: 'success' },
      ]}
      columns={[
        { key: 'referenceNumber', header: 'PO #', type: 'mono' },
        { key: 'supplierId', header: 'Supplier', type: 'supplier' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'orderDate', header: 'Order Date', type: 'date' },
        { key: 'expectedDeliveryDate', header: 'Exp. Delivery', type: 'date' },
        { key: 'totalAmount', header: 'Total Value', type: 'currency' },
        { key: 'paymentStatus', header: 'Payment', type: 'status' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'supplierId', label: 'Supplier', type: 'supplier', required: true },
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'orderDate', label: 'Order Date', type: 'date', required: true },
        { name: 'expectedDeliveryDate', label: 'Expected Delivery', type: 'date', required: true },
        { name: 'subtotal', label: 'Subtotal (₹)', type: 'number', required: true },
        { name: 'taxAmount', label: 'Tax (₹)', type: 'number' },
        { name: 'freightAmount', label: 'Freight (₹)', type: 'number' },
        { name: 'totalAmount', label: 'Total PO Value (₹)', type: 'number', required: true },
        { name: 'paymentTerms', label: 'Payment Terms', type: 'text', defaultValue: 'Net 30 days' },
        { name: 'paymentStatus', label: 'Payment Status', type: 'select', options: ['Unpaid', 'Partially paid', 'Paid'], defaultValue: 'Unpaid' },
        { name: 'status', label: 'Order Status', type: 'select', options: ['Draft', 'Pending approval', 'Approved', 'Issued', 'Partially received', 'Fully received', 'Closed', 'Cancelled'], defaultValue: 'Draft' },
      ]}
    />
  )
}

export function GoodsReceiptsPage() {
  return (
    <CrudModulePage
      title="Goods Receipt Notes (GRN)"
      subtitle="Posting a GRN updates weighted-average site inventory and linked PO fulfilment (duplicate posting blocked)."
      table={db.goodsReceipts}
      entityType="GoodsReceipt"
      refPrefix="GRN"
      columns={[
        { key: 'referenceNumber', header: 'GRN #', type: 'mono' },
        { key: 'poNumber', header: 'PO #', type: 'mono' },
        { key: 'supplierId', header: 'Supplier', type: 'supplier' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'receiptDate', header: 'Receipt Date', type: 'date' },
        { key: 'challanNumber', header: 'Challan #', type: 'mono' },
        { key: 'totalAcceptedValue', header: 'Accepted Value', type: 'currency' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      extraRowActions={(row) =>
        !row.postedToStock ? (
          <button
            type="button"
            title="Post accepted quantities to inventory"
            onClick={async () => {
              const res = await postGoodsReceipt(row.id)
              if (res.ok) toast.success(res.message)
              else toast.error(res.message)
            }}
            className="p-1 rounded hover:bg-emerald-100 text-emerald-700 cursor-pointer"
          >
            <PackageCheck className="h-3.5 w-3.5" />
          </button>
        ) : null
      }
      formFields={[
        { name: 'poNumber', label: 'PO Reference', type: 'text', required: true },
        { name: 'supplierId', label: 'Supplier', type: 'supplier', required: true },
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'receiptDate', label: 'Receipt Date', type: 'date', required: true },
        { name: 'challanNumber', label: 'Delivery Challan #', type: 'text', required: true },
        { name: 'vehicleNumber', label: 'Vehicle Number', type: 'text' },
        { name: 'receivedBy', label: 'Received By', type: 'text', defaultValue: 'Selvakumar M' },
        { name: 'totalAcceptedValue', label: 'Accepted Value (₹)', type: 'number', required: true },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Pending inspection', 'Accepted', 'Partially accepted', 'Rejected', 'Posted'], defaultValue: 'Pending inspection' },
      ]}
    />
  )
}

export function MaterialsMasterPage() {
  return (
    <CrudModulePage
      title="Material Master Catalogue"
      subtitle="Centralized construction materials with units, standard rates, and reorder thresholds"
      table={db.materials}
      entityType="Material"
      refPrefix="MAT"
      columns={[
        { key: 'referenceNumber', header: 'Code', type: 'mono' },
        { key: 'name', header: 'Material Name' },
        { key: 'category', header: 'Category' },
        { key: 'specification', header: 'Specification' },
        { key: 'baseUnit', header: 'Unit' },
        { key: 'standardRate', header: 'Std. Rate', type: 'currency' },
        { key: 'reorderLevel', header: 'Reorder Level', type: 'number' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'name', label: 'Material Name', type: 'text', required: true },
        { name: 'category', label: 'Category', type: 'select', options: MATERIAL_CATEGORIES, required: true },
        { name: 'specification', label: 'Specification / Grade', type: 'text' },
        { name: 'baseUnit', label: 'Base Unit', type: 'select', options: MEASUREMENT_UNITS, required: true },
        { name: 'purchaseUnit', label: 'Purchase Unit', type: 'select', options: MEASUREMENT_UNITS, required: true },
        { name: 'standardRate', label: 'Standard Rate (₹)', type: 'number', required: true },
        { name: 'minStock', label: 'Min Stock', type: 'number' },
        { name: 'reorderLevel', label: 'Reorder Level', type: 'number', required: true },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], defaultValue: 'Active' },
      ]}
    />
  )
}

export function SiteInventoryPage({ lowStockOnly = false }: { lowStockOnly?: boolean }) {
  const materials = useLiveQuery(() => db.materials.toArray(), [], [])
  const projects = useLiveQuery(() => db.projects.toArray(), [], [])
  const sites = useLiveQuery(() => db.sites.toArray(), [], [])
  const txns = useLiveQuery(() => db.stockTransactions.toArray(), [], [])

  const matMap = useMemo(() => new Map(materials.map((m) => [m.id, m])), [materials])
  const projMap = useMemo(() => new Map(projects.map((p) => [p.id, p.name])), [projects])
  const siteMap = useMemo(() => new Map(sites.map((s) => [s.id, s.name])), [sites])

  const rows = useMemo(() => {
    const sums = deriveStockSummaries(txns).map((s) => {
      const m = matMap.get(s.materialId)
      const isLow = m ? s.closingQty <= m.reorderLevel : false
      return {
        ...s,
        id: `${s.materialId}-${s.projectId}-${s.siteId}`,
        materialCode: m?.referenceNumber ?? '—',
        materialName: m?.name ?? 'Unknown',
        unit: m?.baseUnit ?? '',
        reorderLevel: m?.reorderLevel ?? 0,
        projectName: projMap.get(s.projectId) ?? '—',
        siteName: siteMap.get(s.siteId) ?? '—',
        reorderStatus: s.closingQty <= 0 ? 'Out of stock' : isLow ? 'Low stock' : 'Healthy',
        isLow,
      }
    })
    return lowStockOnly ? sums.filter((r) => r.isLow) : sums
  }, [txns, matMap, projMap, siteMap, lowStockOnly])

  const totalValue = sumMoney(rows.map((r) => r.stockValue))

  const columns: ColumnDef<(typeof rows)[number]>[] = [
    { accessorKey: 'materialCode', header: 'Code', cell: ({ row }) => <span className="font-mono-tech text-[11px]">{row.original.materialCode}</span> },
    { accessorKey: 'materialName', header: 'Material' },
    { accessorKey: 'projectName', header: 'Project' },
    { accessorKey: 'siteName', header: 'Site' },
    { accessorKey: 'openingQty', header: 'Opening', cell: ({ row }) => roundQty(row.original.openingQty) },
    { accessorKey: 'receivedQty', header: 'Received', cell: ({ row }) => roundQty(row.original.receivedQty) },
    { accessorKey: 'issuedQty', header: 'Issued', cell: ({ row }) => roundQty(row.original.issuedQty) },
    { accessorKey: 'closingQty', header: 'Closing Stock', cell: ({ row }) => <span className="font-bold tabular-nums">{roundQty(row.original.closingQty)} {row.original.unit}</span> },
    { accessorKey: 'avgUnitCost', header: 'Avg Rate', cell: ({ row }) => formatINR(row.original.avgUnitCost) },
    { accessorKey: 'stockValue', header: 'Stock Value', cell: ({ row }) => <span className="font-semibold tabular-nums">{formatINR(row.original.stockValue)}</span> },
    { accessorKey: 'reorderStatus', header: 'Status', cell: ({ row }) => <StatusBadge status={row.original.reorderStatus === 'Healthy' ? 'Active' : row.original.reorderStatus === 'Low stock' ? 'At risk' : 'Critical'} /> },
  ]

  return (
    <div>
      <PageHeader
        title={lowStockOnly ? 'Low Stock & Reorder Alerts' : 'Site Inventory (Weighted-Average Ledger)'}
        subtitle="All closing balances and unit costs are dynamically derived from posted Stock Transactions"
      />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <KpiCard compact label="Stock Lines" value={rows.length} />
        <KpiCard compact label="Total Inventory Value" value={formatINRCompact(totalValue)} tone="accent" />
        <KpiCard compact label="Low / Reorder Items" value={rows.filter((r) => r.isLow).length} tone="danger" />
        <KpiCard compact label="Posted Ledger Txns" value={txns.length} tone="info" />
      </div>
      <DataTable title={lowStockOnly ? 'Low Stock Alerts' : 'Site Inventory'} data={rows} columns={columns} />
    </div>
  )
}

export function MaterialIssuesPage({ title = 'Material Issues & Consumption' }: { title?: string }) {
  return (
    <CrudModulePage
      title={title}
      subtitle="Issuing reduces store stock; consumption tracks work-activity usage without double-deducting stock."
      table={db.materialIssues}
      entityType="MaterialIssue"
      refPrefix="MI"
      columns={[
        { key: 'referenceNumber', header: 'Issue #', type: 'mono' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'materialName', header: 'Material' },
        { key: 'issuedQty', header: 'Issued', type: 'number' },
        { key: 'consumedQty', header: 'Consumed', type: 'number' },
        { key: 'wastageQty', header: 'Wastage', type: 'number' },
        { key: 'unit', header: 'Unit' },
        { key: 'issueDate', header: 'Date', type: 'date' },
        { key: 'issuedTo', header: 'Issued To' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'materialName', label: 'Material Name', type: 'text', required: true },
        { name: 'unit', label: 'Unit', type: 'select', options: MEASUREMENT_UNITS, required: true },
        { name: 'issuedQty', label: 'Issued Qty', type: 'number', required: true },
        { name: 'consumedQty', label: 'Consumed Qty', type: 'number' },
        { name: 'wastageQty', label: 'Wastage Qty', type: 'number' },
        { name: 'issueDate', label: 'Issue Date', type: 'date', required: true },
        { name: 'issuedTo', label: 'Issued To', type: 'text', required: true },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Submitted', 'Approved', 'Posted', 'Reversed'], defaultValue: 'Draft' },
      ]}
    />
  )
}

export function StockTransfersPage() {
  return (
    <CrudModulePage
      title="Inter-Site Stock Transfers"
      subtitle="Move materials between construction sites with separate in-transit tracking"
      table={db.stockTransfers}
      entityType="StockTransfer"
      refPrefix="ST"
      columns={[
        { key: 'referenceNumber', header: 'Transfer #', type: 'mono' },
        { key: 'materialName', header: 'Material' },
        { key: 'fromProjectId', header: 'From Project', type: 'project' },
        { key: 'toProjectId', header: 'To Project', type: 'project' },
        { key: 'quantity', header: 'Qty', type: 'number' },
        { key: 'unit', header: 'Unit' },
        { key: 'transferDate', header: 'Date', type: 'date' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'materialName', label: 'Material Name', type: 'text', required: true },
        { name: 'fromProjectId', label: 'Source Project', type: 'project', required: true },
        { name: 'toProjectId', label: 'Destination Project', type: 'project', required: true },
        { name: 'quantity', label: 'Quantity', type: 'number', required: true },
        { name: 'unit', label: 'Unit', type: 'select', options: MEASUREMENT_UNITS, required: true },
        { name: 'transferDate', label: 'Transfer Date', type: 'date', required: true },
        { name: 'requestedBy', label: 'Requested By', type: 'text', defaultValue: 'Selvakumar M' },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Pending approval', 'Approved', 'Dispatched', 'In transit', 'Received', 'Cancelled'], defaultValue: 'Draft' },
      ]}
    />
  )
}

export function StockAdjustmentsPage() {
  return (
    <CrudModulePage
      title="Stock Adjustments & Reconciliation"
      subtitle="Only approved physical count, damage, or loss adjustments impact inventory balances"
      table={db.stockAdjustments}
      entityType="StockAdjustment"
      refPrefix="ADJ"
      columns={[
        { key: 'referenceNumber', header: 'Adj #', type: 'mono' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'materialName', header: 'Material' },
        { key: 'systemQty', header: 'System Qty', type: 'number' },
        { key: 'physicalQty', header: 'Physical Qty', type: 'number' },
        { key: 'differenceQty', header: 'Diff', type: 'number' },
        { key: 'reason', header: 'Reason' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'materialName', label: 'Material', type: 'text', required: true },
        { name: 'systemQty', label: 'System Qty', type: 'number', required: true },
        { name: 'physicalQty', label: 'Physical Qty', type: 'number', required: true },
        { name: 'differenceQty', label: 'Difference', type: 'number', required: true },
        { name: 'reason', label: 'Reason', type: 'select', options: ['Physical count correction', 'Damage', 'Loss', 'Expiry', 'Opening balance correction', 'Authorized inventory correction'], required: true },
        { name: 'adjustmentDate', label: 'Date', type: 'date', required: true },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Pending approval', 'Approved', 'Rejected'], defaultValue: 'Pending approval' },
      ]}
    />
  )
}
