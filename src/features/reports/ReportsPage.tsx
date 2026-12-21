import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/database/db'
import { PageHeader } from '@/components/common/PageHeader'
import { DataTable } from '@/components/tables/DataTable'
import { StatusBadge } from '@/components/common/StatusBadge'
import { formatDate, formatINR } from '@/utils/format'
import type { ColumnDef } from '@tanstack/react-table'

const DATASETS = [
  { key: 'projects', label: 'Project Status & Progress Report' },
  { key: 'progress', label: 'Daily Progress Report Register' },
  { key: 'materials', label: 'Material Master & Reorder Report' },
  { key: 'procurement', label: 'Purchase Order Procurement Report' },
  { key: 'labour', label: 'Labour & Workforce Attendance Report' },
  { key: 'contractors', label: 'Contractor Work Orders & Billing Report' },
  { key: 'equipment', label: 'Equipment Utilization & Fleet Report' },
  { key: 'finance', label: 'Financial Invoices & Receivables Report' },
  { key: 'quality', label: 'Quality Inspections & NCR Report' },
  { key: 'safety', label: 'Site Safety Records Report' },
] as const

export function ReportsPage({ defaultDataset = 'projects' }: { defaultDataset?: string }) {
  const [dataset, setDataset] = useState(defaultDataset)

  const projects = useLiveQuery(() => db.projects.toArray(), [], [])
  const dprs = useLiveQuery(() => db.dailyProgress.toArray(), [], [])
  const materials = useLiveQuery(() => db.materials.toArray(), [], [])
  const pos = useLiveQuery(() => db.purchaseOrders.toArray(), [], [])
  const attendance = useLiveQuery(() => db.attendance.toArray(), [], [])
  const workOrders = useLiveQuery(() => db.workOrders.toArray(), [], [])
  const equipment = useLiveQuery(() => db.equipment.toArray(), [], [])
  const invoices = useLiveQuery(() => db.invoices.toArray(), [], [])
  const qis = useLiveQuery(() => db.qualityInspections.toArray(), [], [])
  const safety = useLiveQuery(() => db.safetyRecords.toArray(), [], [])

  const { title, rows, columns } = useMemo((): { title: string; rows: any[]; columns: ColumnDef<any>[] } => {
    switch (dataset) {
      case 'progress':
        return {
          title: 'Daily Progress Report Register',
          rows: dprs,
          columns: [
            { accessorKey: 'referenceNumber', header: 'DPR #' },
            { accessorKey: 'reportDate', header: 'Date', cell: ({ row }) => formatDate(row.original.reportDate) },
            { accessorKey: 'engineerName', header: 'Engineer' },
            { accessorKey: 'labourCount', header: 'Labour' },
            { accessorKey: 'weather', header: 'Weather' },
            { accessorKey: 'progressPct', header: 'Progress %' },
            { accessorKey: 'status', header: 'Status', cell: ({ row }) => <StatusBadge status={row.original.status} /> },
          ],
        }
      case 'materials':
        return {
          title: 'Material Master Report',
          rows: materials,
          columns: [
            { accessorKey: 'referenceNumber', header: 'Code' },
            { accessorKey: 'name', header: 'Material' },
            { accessorKey: 'category', header: 'Category' },
            { accessorKey: 'baseUnit', header: 'Unit' },
            { accessorKey: 'standardRate', header: 'Std Rate', cell: ({ row }) => formatINR(row.original.standardRate) },
            { accessorKey: 'reorderLevel', header: 'Reorder Level' },
          ],
        }
      case 'procurement':
        return {
          title: 'Purchase Order Procurement Report',
          rows: pos,
          columns: [
            { accessorKey: 'referenceNumber', header: 'PO #' },
            { accessorKey: 'orderDate', header: 'Date', cell: ({ row }) => formatDate(row.original.orderDate) },
            { accessorKey: 'totalAmount', header: 'Total Amount', cell: ({ row }) => formatINR(row.original.totalAmount) },
            { accessorKey: 'paymentStatus', header: 'Payment', cell: ({ row }) => <StatusBadge status={row.original.paymentStatus} /> },
            { accessorKey: 'status', header: 'Status', cell: ({ row }) => <StatusBadge status={row.original.status} /> },
          ],
        }
      case 'labour':
        return {
          title: 'Labour Attendance Report',
          rows: attendance,
          columns: [
            { accessorKey: 'date', header: 'Date', cell: ({ row }) => formatDate(row.original.date) },
            { accessorKey: 'personName', header: 'Worker' },
            { accessorKey: 'shift', header: 'Shift' },
            { accessorKey: 'regularHours', header: 'Reg Hrs' },
            { accessorKey: 'overtimeHours', header: 'OT Hrs' },
            { accessorKey: 'status', header: 'Status', cell: ({ row }) => <StatusBadge status={row.original.status} /> },
          ],
        }
      case 'contractors':
        return {
          title: 'Contractor Work Orders Report',
          rows: workOrders,
          columns: [
            { accessorKey: 'referenceNumber', header: 'WO #' },
            { accessorKey: 'workCategory', header: 'Category' },
            { accessorKey: 'orderValue', header: 'Order Value', cell: ({ row }) => formatINR(row.original.orderValue) },
            { accessorKey: 'certifiedValue', header: 'Certified', cell: ({ row }) => formatINR(row.original.certifiedValue) },
            { accessorKey: 'billedValue', header: 'Billed', cell: ({ row }) => formatINR(row.original.billedValue) },
            { accessorKey: 'status', header: 'Status', cell: ({ row }) => <StatusBadge status={row.original.status} /> },
          ],
        }
      case 'equipment':
        return {
          title: 'Equipment Fleet Report',
          rows: equipment,
          columns: [
            { accessorKey: 'referenceNumber', header: 'Eqp #' },
            { accessorKey: 'name', header: 'Name' },
            { accessorKey: 'category', header: 'Category' },
            { accessorKey: 'ownershipType', header: 'Ownership' },
            { accessorKey: 'meterReading', header: 'Meter' },
            { accessorKey: 'nextMaintenanceDate', header: 'Next Maint', cell: ({ row }) => formatDate(row.original.nextMaintenanceDate) },
            { accessorKey: 'status', header: 'Status', cell: ({ row }) => <StatusBadge status={row.original.status} /> },
          ],
        }
      case 'finance':
        return {
          title: 'Client Invoices & Receivables Report',
          rows: invoices,
          columns: [
            { accessorKey: 'referenceNumber', header: 'Invoice #' },
            { accessorKey: 'invoiceDate', header: 'Date', cell: ({ row }) => formatDate(row.original.invoiceDate) },
            { accessorKey: 'dueDate', header: 'Due Date', cell: ({ row }) => formatDate(row.original.dueDate) },
            { accessorKey: 'totalAmount', header: 'Total', cell: ({ row }) => formatINR(row.original.totalAmount) },
            { accessorKey: 'paidAmount', header: 'Paid', cell: ({ row }) => formatINR(row.original.paidAmount) },
            { accessorKey: 'status', header: 'Status', cell: ({ row }) => <StatusBadge status={row.original.status} /> },
          ],
        }
      case 'quality':
        return {
          title: 'Quality Inspections Report',
          rows: qis,
          columns: [
            { accessorKey: 'referenceNumber', header: 'QI #' },
            { accessorKey: 'inspectionType', header: 'Type' },
            { accessorKey: 'workActivity', header: 'Activity' },
            { accessorKey: 'inspector', header: 'Inspector' },
            { accessorKey: 'result', header: 'Result', cell: ({ row }) => <StatusBadge status={row.original.result} /> },
            { accessorKey: 'status', header: 'Status', cell: ({ row }) => <StatusBadge status={row.original.status} /> },
          ],
        }
      case 'safety':
        return {
          title: 'Site Safety Report',
          rows: safety,
          columns: [
            { accessorKey: 'referenceNumber', header: 'Ref #' },
            { accessorKey: 'recordType', header: 'Type' },
            { accessorKey: 'category', header: 'Category' },
            { accessorKey: 'title', header: 'Title' },
            { accessorKey: 'date', header: 'Date', cell: ({ row }) => formatDate(row.original.date) },
            { accessorKey: 'status', header: 'Status', cell: ({ row }) => <StatusBadge status={row.original.status} /> },
          ],
        }
      default:
        return {
          title: 'Project Portfolio Status Report',
          rows: projects,
          columns: [
            { accessorKey: 'referenceNumber', header: 'Project ID' },
            { accessorKey: 'name', header: 'Project Name' },
            { accessorKey: 'city', header: 'City' },
            { accessorKey: 'projectType', header: 'Type' },
            { accessorKey: 'revisedContractValue', header: 'Contract Value', cell: ({ row }) => formatINR(row.original.revisedContractValue) },
            { accessorKey: 'plannedProgress', header: 'Plan %' },
            { accessorKey: 'actualProgress', header: 'Actual %' },
            { accessorKey: 'scheduleStatus', header: 'Schedule', cell: ({ row }) => <StatusBadge status={row.original.scheduleStatus} /> },
          ],
        }
    }
  }, [dataset, projects, dprs, materials, pos, attendance, workOrders, equipment, invoices, qis, safety])

  return (
    <div>
      <PageHeader
        title="Reports & Analytics Centre"
        subtitle="Export live construction ERP datasets to PDF, Excel (.xlsx), CSV, or Print directly from browser storage"
      />
      <div className="flex flex-wrap gap-1.5 mb-4">
        {DATASETS.map((d) => (
          <button
            key={d.key}
            type="button"
            onClick={() => setDataset(d.key)}
            className={`px-2.5 py-1.5 rounded text-xs font-medium border cursor-pointer transition-colors ${
              dataset === d.key
                ? 'bg-[#172B42] text-white border-[#172B42] dark:bg-[#F59E0B] dark:text-[#101720] dark:border-[#F59E0B]'
                : 'bg-surface border-default text-primary-ink hover:bg-surface-elevated'
            }`}
          >
            {d.label.replace(' Report', '')}
          </button>
        ))}
      </div>
      <DataTable title={title} data={rows} columns={columns} />
    </div>
  )
}
