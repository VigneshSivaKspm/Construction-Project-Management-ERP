import { useNavigate } from 'react-router-dom'
import {
  Building2,
  CheckSquare,
  ClipboardCheck,
  FileSpreadsheet,
  HardHat,
  PackageMinus,
  PackagePlus,
  Receipt,
  ShieldAlert,
  ShoppingCart,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react'
import { Modal } from '@/components/common/Modal'
import { useAppStore } from '@/stores/appStore'

const QUICK_ACTIONS = [
  { label: 'New Project', path: '/projects', icon: Building2, desc: 'Create construction project' },
  { label: 'New Client', path: '/clients', icon: Users, desc: 'Register a client record' },
  { label: 'New Task', path: '/tasks', icon: CheckSquare, desc: 'Assign site or office task' },
  { label: 'Daily Progress Report', path: '/site-operations/daily-progress', icon: HardHat, desc: 'Log today’s site progress' },
  { label: 'Purchase Requisition', path: '/procurement/requisitions', icon: FileSpreadsheet, desc: 'Request materials for site' },
  { label: 'Purchase Order', path: '/procurement/purchase-orders', icon: ShoppingCart, desc: 'Issue supplier PO' },
  { label: 'Material Receipt (GRN)', path: '/procurement/goods-receipts', icon: PackagePlus, desc: 'Receive & inspect delivery' },
  { label: 'Material Issue', path: '/inventory/issues', icon: PackageMinus, desc: 'Issue stock to work crew' },
  { label: 'Labour Attendance', path: '/workforce/attendance', icon: UserCheck, desc: 'Record daily attendance' },
  { label: 'Expense Entry', path: '/finance/expenses', icon: Wallet, desc: 'Log site or office expense' },
  { label: 'Client Invoice', path: '/finance/invoices', icon: Receipt, desc: 'Generate billing invoice' },
  { label: 'Site Inspection', path: '/quality/inspections', icon: ClipboardCheck, desc: 'Request QA/QC inspection' },
  { label: 'Safety Incident', path: '/safety/incidents', icon: ShieldAlert, desc: 'Report safety incident' },
]

export function QuickCreateModal() {
  const open = useAppStore((s) => s.quickCreateOpen)
  const setOpen = useAppStore((s) => s.setQuickCreateOpen)
  const navigate = useNavigate()

  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      title="Global Quick Create"
      subtitle="Jump directly to create any construction ERP operational record"
      size="lg"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {QUICK_ACTIONS.map((a) => {
          const Icon = a.icon
          return (
            <button
              key={a.label}
              type="button"
              onClick={() => {
                navigate(a.path)
                setOpen(false)
              }}
              className="flex items-start gap-2.5 p-2.5 rounded-md border border-default bg-surface hover:bg-surface-elevated hover:border-[#F59E0B] text-left transition-all cursor-pointer"
            >
              <div className="p-1.5 rounded bg-[#172B42]/10 dark:bg-[#F59E0B]/15 text-[#172B42] dark:text-[#FBBF24] shrink-0">
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-primary-ink truncate">{a.label}</div>
                <div className="text-[11px] text-muted-ink truncate">{a.desc}</div>
              </div>
            </button>
          )
        })}
      </div>
    </Modal>
  )
}
