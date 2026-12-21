import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { db } from '@/database/db'
import { CrudModulePage } from '@/components/common/CrudModulePage'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { useAppStore } from '@/stores/appStore'
import { formatDate, formatINRCompact } from '@/utils/format'

export function WBSPage() {
  const activeProjectId = useAppStore((s) => s.activeProjectId)
  const projects = useLiveQuery(() => db.projects.toArray(), [], [])
  const [selectedProjId, setSelectedProjId] = useState(activeProjectId !== 'all' ? activeProjectId : 'prj-1')
  const projectId = activeProjectId !== 'all' ? activeProjectId : selectedProjId
  const nodes = useLiveQuery(() => db.wbsNodes.where('projectId').equals(projectId).toArray(), [projectId], [])
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set())

  const roots = useMemo(() => nodes.filter((n) => !n.parentId), [nodes])
  const childrenMap = useMemo(() => {
    const m = new Map<string, typeof nodes>()
    nodes.forEach((n) => {
      if (n.parentId) {
        const list = m.get(n.parentId) ?? []
        list.push(n)
        m.set(n.parentId, list)
      }
    })
    return m
  }, [nodes])

  const renderNode = (node: (typeof nodes)[number], depth = 0): React.ReactNode => {
    const kids = childrenMap.get(node.id) ?? []
    const isCollapsed = collapsed.has(node.id)
    return (
      <div key={node.id}>
        <div
          className="flex items-center justify-between gap-3 py-2 px-3 border-b border-default hover:bg-surface-elevated text-xs"
          style={{ paddingLeft: `${12 + depth * 22}px` }}
        >
          <div className="flex items-center gap-2 min-w-0">
            {kids.length > 0 ? (
              <button
                type="button"
                onClick={() =>
                  setCollapsed((prev) => {
                    const next = new Set(prev)
                    if (next.has(node.id)) next.delete(node.id)
                    else next.add(node.id)
                    return next
                  })
                }
                className="text-muted-ink hover:text-primary-ink cursor-pointer"
              >
                {isCollapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              </button>
            ) : (
              <span className="w-3.5 inline-block" />
            )}
            <span className="font-mono-tech text-[11px] font-semibold text-[#D97706]">{node.code}</span>
            <span className={depth === 0 ? 'font-bold text-primary-ink' : 'font-medium text-primary-ink'}>{node.name}</span>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <span className="text-muted-ink hidden md:inline">{node.responsibleEngineer}</span>
            <span className="tabular-nums text-[11px] text-muted-ink hidden sm:inline">Wt {node.progressWeight}%</span>
            <span className="tabular-nums font-medium">{formatINRCompact(node.budgetAllocation)}</span>
            <span className="tabular-nums font-semibold w-10 text-right">{node.progress}%</span>
            <StatusBadge status={node.status} />
          </div>
        </div>
        {!isCollapsed && kids.map((k) => renderNode(k, depth + 1))}
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title="Work Breakdown Structure (WBS)"
        subtitle="Hierarchical work package decomposition with budget allocation and weighted progress"
        actions={
          activeProjectId === 'all' && (
            <select value={selectedProjId} onChange={(e) => setSelectedProjId(e.target.value)} className="erp-input py-1 text-xs w-60">
              {projects.map((p) => <option key={p.id} value={p.id}>{p.referenceNumber} — {p.name}</option>)}
            </select>
          )
        }
      />
      <div className="erp-card overflow-hidden">
        {roots.map((r) => renderNode(r, 0))}
      </div>
    </div>
  )
}

export function SchedulePage() {
  return (
    <CrudModulePage
      title="Project Schedule & Work Activities"
      subtitle="Master construction activities with baseline dates, duration, and actual progress"
      table={db.scheduleActivities}
      entityType="Activity"
      refPrefix="ACT"
      columns={[
        { key: 'referenceNumber', header: 'ID', type: 'mono' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'wbsCode', header: 'WBS', type: 'mono' },
        { key: 'name', header: 'Activity Name' },
        { key: 'assignedEngineer', header: 'Engineer' },
        { key: 'plannedStart', header: 'Start', type: 'date' },
        { key: 'plannedFinish', header: 'Finish', type: 'date' },
        { key: 'durationDays', header: 'Days', type: 'number' },
        { key: 'actualProgress', header: 'Progress %', type: 'number' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'wbsCode', label: 'WBS Code', type: 'text', required: true },
        { name: 'name', label: 'Activity Name', type: 'text', required: true },
        { name: 'assignedEngineer', label: 'Assigned Engineer', type: 'text' },
        { name: 'plannedStart', label: 'Planned Start', type: 'date', required: true },
        { name: 'plannedFinish', label: 'Planned Finish', type: 'date', required: true },
        { name: 'durationDays', label: 'Duration (Days)', type: 'number' },
        { name: 'actualProgress', label: 'Actual Progress (%)', type: 'number' },
        { name: 'status', label: 'Status', type: 'select', options: ['Not started', 'Ready', 'In progress', 'Blocked', 'Delayed', 'Completed', 'On hold', 'Cancelled'], defaultValue: 'Not started' },
      ]}
    />
  )
}

export function MilestonesPage() {
  return (
    <CrudModulePage
      title="Project Milestones"
      subtitle="Key contract and billing milestones linked to project execution"
      table={db.milestones}
      entityType="Milestone"
      refPrefix="MS"
      kpiCards={(rows) => [
        { label: 'Total Milestones', value: rows.length },
        { label: 'Completed', value: rows.filter((r) => r.status === 'Completed' || r.status === 'Approved').length, tone: 'success' },
        { label: 'Overdue', value: rows.filter((r) => r.status === 'Overdue').length, tone: 'danger' },
        { label: 'Due / Upcoming', value: rows.filter((r) => r.status === 'Due' || r.status === 'Upcoming').length, tone: 'warning' },
      ]}
      columns={[
        { key: 'referenceNumber', header: 'Ref #', type: 'mono' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'name', header: 'Milestone' },
        { key: 'plannedDate', header: 'Planned Date', type: 'date' },
        { key: 'responsiblePerson', header: 'Owner' },
        { key: 'billingPercentage', header: 'Billing %', type: 'number' },
        { key: 'billingAmount', header: 'Billing Value', type: 'currency' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'name', label: 'Milestone Name', type: 'text', required: true },
        { name: 'plannedDate', label: 'Planned Date', type: 'date', required: true },
        { name: 'responsiblePerson', label: 'Responsible Person', type: 'text' },
        { name: 'billingPercentage', label: 'Billing %', type: 'number' },
        { name: 'billingAmount', label: 'Billing Amount (₹)', type: 'number' },
        { name: 'status', label: 'Status', type: 'select', options: ['Upcoming', 'In progress', 'Due', 'Overdue', 'Completed', 'Approved'], defaultValue: 'Upcoming' },
      ]}
    />
  )
}

export function CalendarPage() {
  const milestones = useLiveQuery(() => db.milestones.toArray(), [], [])
  const tasks = useLiveQuery(() => db.tasks.toArray(), [], [])
  const maintenance = useLiveQuery(() => db.maintenance.toArray(), [], [])

  const events = useMemo(() => {
    const items = [
      ...milestones.map((m) => ({ date: m.plannedDate, title: m.name, type: 'Milestone', status: m.status })),
      ...tasks.map((t) => ({ date: t.dueDate, title: t.title, type: 'Task', status: t.status })),
      ...maintenance.map((m) => ({ date: m.scheduledDate, title: `Maint: ${m.equipmentName}`, type: 'Maintenance', status: m.status })),
    ]
    return items.sort((a, b) => a.date.localeCompare(b.date))
  }, [milestones, tasks, maintenance])

  return (
    <div>
      <PageHeader
        title="Construction Calendar & Agenda"
        subtitle="Unified timeline of project milestones, tasks, and scheduled equipment maintenance"
      />
      <div className="erp-card divide-y divide-[var(--border)]">
        {events.slice(0, 40).map((e, i) => (
          <div key={i} className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs hover:bg-surface-elevated">
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-mono-tech text-[11px] font-semibold text-[#D97706] w-24 shrink-0">
                {formatDate(e.date)}
              </span>
              <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-surface-elevated border border-default text-muted-ink shrink-0">
                {e.type}
              </span>
              <span className="font-medium text-primary-ink truncate">{e.title}</span>
            </div>
            <StatusBadge status={e.status} />
          </div>
        ))}
      </div>
    </div>
  )
}
