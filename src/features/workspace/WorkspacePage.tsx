import { useLiveQuery } from 'dexie-react-hooks'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, CheckSquare, ClipboardList, HardHat, ShieldAlert, ShoppingCart, Wallet } from 'lucide-react'
import { db } from '@/database/db'
import { useAppStore } from '@/stores/appStore'
import { getRoleById } from '@/config/permissions'
import { PageHeader } from '@/components/common/PageHeader'
import { KpiCard } from '@/components/common/KpiCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { formatDate, formatINRCompact } from '@/utils/format'

export function WorkspacePage() {
  const navigate = useNavigate()
  const activeRoleId = useAppStore((s) => s.activeRoleId)
  const role = getRoleById(activeRoleId)

  const tasks = useLiveQuery(() => db.tasks.toArray(), [], [])
  const projects = useLiveQuery(() => db.projects.toArray(), [], [])
  const reqs = useLiveQuery(() => db.requisitions.toArray(), [], [])
  const invoices = useLiveQuery(() => db.invoices.toArray(), [], [])
  const dprs = useLiveQuery(() => db.dailyProgress.toArray(), [], [])
  const safety = useLiveQuery(() => db.safetyRecords.toArray(), [], [])

  const openTasks = tasks.filter((t) => t.status !== 'Completed' && t.status !== 'Cancelled')
  const pendingReqs = reqs.filter((r) => r.status === 'Submitted' || r.status === 'Under review')
  const overdueInvs = invoices.filter((i) => i.status === 'Overdue')
  const pendingDprs = dprs.filter((d) => d.status === 'Submitted' || d.status === 'Draft')
  const openSafety = safety.filter((s) => s.status === 'Open' || s.status === 'Under investigation')

  const shortcuts = [
    { label: 'Projects Portfolio', desc: 'Monitor execution & progress', path: '/projects', icon: HardHat },
    { label: 'Daily Progress Reports', desc: 'Submit or approve site DPRs', path: '/site-operations/daily-progress', icon: ClipboardList },
    { label: 'Purchase Requisitions', desc: 'Review pending material requests', path: '/procurement/requisitions', icon: ShoppingCart },
    { label: 'Client Invoices & RA Bills', desc: 'Track billing & receivables', path: '/finance/invoices', icon: Wallet },
    { label: 'Safety Observations', desc: 'Inspect hazards & corrective actions', path: '/safety/observations', icon: ShieldAlert },
    { label: 'My Tasks', desc: 'Follow assigned deadlines', path: '/tasks', icon: CheckSquare },
  ]

  return (
    <div>
      <PageHeader
        title={`My Workspace — ${role.defaultUserName}`}
        subtitle={`Personalized operational cockpit for role: ${role.name} (${role.description})`}
        badge={<StatusBadge status={role.readOnly ? 'Read-Only Demo' : 'Active Session'} />}
      />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-4">
        <KpiCard compact label="Assigned Projects" value={projects.length} to="/projects" />
        <KpiCard compact label="Open Tasks" value={openTasks.length} tone="info" to="/tasks" />
        <KpiCard compact label="Pending PRs" value={pendingReqs.length} tone="warning" to="/procurement/requisitions" />
        <KpiCard compact label="DPRs to Review" value={pendingDprs.length} tone="accent" to="/site-operations/daily-progress" />
        <KpiCard compact label="Overdue Invoices" value={overdueInvs.length} tone="danger" to="/finance/receivables" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
        {shortcuts.map((s) => {
          const Icon = s.icon
          return (
            <button
              key={s.path}
              type="button"
              onClick={() => navigate(s.path)}
              className="erp-card p-3.5 text-left hover:border-[#F59E0B] transition-all flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded bg-[#172B42]/10 dark:bg-[#F59E0B]/15 text-[#172B42] dark:text-[#FBBF24]">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-primary-ink truncate">{s.label}</div>
                  <div className="text-[11px] text-muted-ink truncate">{s.desc}</div>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-ink shrink-0" />
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="erp-card p-3.5">
          <h3 className="text-xs font-bold uppercase tracking-wide text-primary-ink mb-2.5">Open Action Items & Tasks</h3>
          <div className="divide-y divide-[var(--border)]">
            {openTasks.slice(0, 7).map((t) => (
              <div key={t.id} className="py-2 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <div className="font-medium text-primary-ink truncate">{t.title}</div>
                  <div className="text-[11px] text-muted-ink">Due: {formatDate(t.dueDate)} • {t.assignedTo}</div>
                </div>
                <StatusBadge status={t.priority} />
              </div>
            ))}
          </div>
        </div>

        <div className="erp-card p-3.5">
          <h3 className="text-xs font-bold uppercase tracking-wide text-primary-ink mb-2.5">Attention Required (Cross-Module)</h3>
          <div className="divide-y divide-[var(--border)] text-xs">
            {pendingReqs.slice(0, 3).map((r) => (
              <div key={r.id} onClick={() => navigate('/procurement/requisitions')} className="py-2 flex items-center justify-between cursor-pointer hover:bg-surface-elevated">
                <div>
                  <div className="font-medium">{r.referenceNumber} — Purchase Requisition</div>
                  <div className="text-[11px] text-muted-ink">{formatINRCompact(r.estimatedAmount)} • {r.requestedBy}</div>
                </div>
                <StatusBadge status={r.status} />
              </div>
            ))}
            {openSafety.slice(0, 3).map((s) => (
              <div key={s.id} onClick={() => navigate('/safety/observations')} className="py-2 flex items-center justify-between cursor-pointer hover:bg-surface-elevated">
                <div>
                  <div className="font-medium">{s.referenceNumber} — {s.title}</div>
                  <div className="text-[11px] text-muted-ink">{s.category} • {formatDate(s.date)}</div>
                </div>
                <StatusBadge status={s.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
