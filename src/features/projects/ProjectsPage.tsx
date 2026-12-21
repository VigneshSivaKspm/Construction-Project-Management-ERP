import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Eye, LayoutGrid, List, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { db } from '@/database/db'
import { useAppStore } from '@/stores/appStore'
import { PageHeader } from '@/components/common/PageHeader'
import { KpiCard } from '@/components/common/KpiCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { DataTable } from '@/components/tables/DataTable'
import { Modal } from '@/components/common/Modal'
import { CONTRACT_TYPES, PROJECT_STATUSES, PROJECT_TYPES, TAMIL_NADU_CITIES } from '@/config/constants'
import { logActivity, nextRef } from '@/services/business/erpService'
import { daysOffsetISO, formatDate, formatINRCompact, makeId, nowISO, sumMoney, todayISO } from '@/utils/format'
import type { ColumnDef } from '@tanstack/react-table'
import type { Project } from '@/types/erp'

export function ProjectsPage({ completedOnly = false }: { completedOnly?: boolean }) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const activeBranchId = useAppStore((s) => s.activeBranchId)
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table')
  const [showCreate, setShowCreate] = useState(false)

  const projectsAll = useLiveQuery(() => db.projects.toArray(), [], [])
  const clients = useLiveQuery(() => db.clients.toArray(), [], [])
  const budgets = useLiveQuery(() => db.budgets.toArray(), [], [])
  const clientMap = useMemo(() => new Map(clients.map((c) => [c.id, c.companyName || c.fullName])), [clients])

  const statusFilter = searchParams.get('status')
  const projects = useMemo(() => {
    return projectsAll.filter((p) => {
      if (activeBranchId !== 'all' && p.branchId !== activeBranchId) return false
      if (completedOnly) return p.status === 'Completed' || p.status === 'Handed over'
      if (statusFilter === 'active') return ['In progress', 'Mobilization', 'Delayed', 'Approved'].includes(p.status)
      return true
    })
  }, [projectsAll, activeBranchId, completedOnly, statusFilter])

  const [form, setForm] = useState({
    name: '',
    clientId: '',
    projectType: PROJECT_TYPES[0],
    contractType: CONTRACT_TYPES[0],
    city: TAMIL_NADU_CITIES[0],
    projectManager: 'Aravind Subramanian',
    siteEngineer: 'Prakash Kumar',
    builtUpArea: 12000,
    floors: 3,
    originalContractValue: 25000000,
    originalBudget: 21000000,
    plannedStartDate: todayISO(),
    plannedCompletionDate: daysOffsetISO(270),
    status: 'Planning' as Project['status'],
    description: '',
  })

  const handleCreate = async () => {
    if (!form.name.trim() || !form.clientId) {
      toast.error('Please enter project name and select a client.')
      return
    }
    const ref = await nextRef('PRJ')
    const id = makeId('prj')
    const ts = nowISO()
    await db.projects.add({
      id,
      referenceNumber: ref,
      name: form.name.trim(),
      clientId: form.clientId,
      description: form.description || `${form.projectType} in ${form.city}`,
      projectType: form.projectType,
      contractType: form.contractType,
      projectManager: form.projectManager,
      planningEngineer: 'Deepak Raj',
      siteEngineer: form.siteEngineer,
      siteSupervisor: 'Manikandan R',
      priority: 'Medium',
      location: `${form.city}, Tamil Nadu`,
      city: form.city,
      district: form.city,
      state: 'Tamil Nadu',
      pinCode: '636001',
      plotArea: Math.round(form.builtUpArea * 0.65),
      builtUpArea: form.builtUpArea,
      carpetArea: Math.round(form.builtUpArea * 0.8),
      floors: form.floors,
      blocks: 1,
      contractDate: form.plannedStartDate,
      plannedStartDate: form.plannedStartDate,
      plannedCompletionDate: form.plannedCompletionDate,
      originalContractValue: Number(form.originalContractValue),
      approvedVariations: 0,
      revisedContractValue: Number(form.originalContractValue),
      originalBudget: Number(form.originalBudget),
      approvedBudgetRevisions: 0,
      clientAdvance: 0,
      retentionPercentage: 5,
      contingencyAllowance: Math.round(Number(form.originalBudget) * 0.03),
      billingMethod: 'Running Account (RA) Bill',
      paymentTerms: '30 days from certification',
      plannedProgress: 0,
      actualProgress: 0,
      scheduleStatus: 'On schedule',
      status: form.status,
      createdAt: ts,
      updatedAt: ts,
    })
    await logActivity({
      action: 'PROJECT_CREATED',
      entityType: 'Project',
      entityId: id,
      entityRef: ref,
      projectId: id,
      description: `Created project ${form.name}`,
    })
    toast.success(`Project ${ref} created.`)
    setShowCreate(false)
    navigate(`/projects/${id}`)
  }

  const columns: ColumnDef<Project>[] = [
    {
      accessorKey: 'referenceNumber',
      header: 'Project ID',
      cell: ({ row }) => (
        <span className="font-mono-tech text-[11.5px] font-semibold text-[#172B42] dark:text-[#91B3D0]">
          {row.original.referenceNumber}
        </span>
      ),
    },
    {
      accessorKey: 'name',
      header: 'Project Name',
      cell: ({ row }) => (
        <div>
          <div className="font-semibold text-primary-ink">{row.original.name}</div>
          <div className="text-[11px] text-muted-ink">{row.original.projectType} • {row.original.city}</div>
        </div>
      ),
    },
    {
      accessorKey: 'clientId',
      header: 'Client',
      cell: ({ row }) => clientMap.get(row.original.clientId) ?? '—',
    },
    { accessorKey: 'projectManager', header: 'Project Manager' },
    {
      accessorKey: 'revisedContractValue',
      header: 'Contract Value',
      cell: ({ row }) => <span className="tabular-nums font-medium">{formatINRCompact(row.original.revisedContractValue)}</span>,
    },
    {
      id: 'actualCost',
      header: 'Actual Cost',
      cell: ({ row }) => {
        const spent = sumMoney(budgets.filter((b) => b.projectId === row.original.id).map((b) => b.actualCost))
        return <span className="tabular-nums">{formatINRCompact(spent)}</span>
      },
    },
    {
      accessorKey: 'actualProgress',
      header: 'Progress',
      cell: ({ row }) => (
        <div className="flex items-center gap-2 min-w-[100px]">
          <div className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{
                width: `${row.original.actualProgress}%`,
                backgroundColor: row.original.scheduleStatus === 'Delayed' ? '#DC2626' : '#F59E0B',
              }}
            />
          </div>
          <span className="tabular-nums text-[11px] font-semibold w-8">{row.original.actualProgress}%</span>
        </div>
      ),
    },
    { accessorKey: 'scheduleStatus', header: 'Schedule', cell: ({ row }) => <StatusBadge status={row.original.scheduleStatus} /> },
    { accessorKey: 'status', header: 'Status', cell: ({ row }) => <StatusBadge status={row.original.status} /> },
    {
      id: 'actions',
      header: 'Open',
      cell: ({ row }) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            navigate(`/projects/${row.original.id}`)
          }}
          className="p-1 rounded hover:bg-surface-elevated text-muted-ink hover:text-primary-ink cursor-pointer"
        >
          <Eye className="h-3.5 w-3.5" />
        </button>
      ),
    },
  ]

  const totalContract = sumMoney(projects.map((p) => p.revisedContractValue))
  const totalBudget = sumMoney(projects.map((p) => p.originalBudget + p.approvedBudgetRevisions))
  const delayedCount = projects.filter((p) => p.scheduleStatus === 'Delayed').length

  return (
    <div>
      <PageHeader
        title={completedOnly ? 'Completed & Handed Over Projects' : statusFilter === 'active' ? 'Active Construction Projects' : 'All Construction Projects'}
        subtitle="Centralized project portfolio with schedule, contract value, budget, and progress control"
        actions={
          <>
            <div className="flex rounded-md border border-default overflow-hidden">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1.5 cursor-pointer ${viewMode === 'table' ? 'bg-[#172B42] text-white dark:bg-[#F59E0B] dark:text-[#101720]' : 'bg-surface text-muted-ink'}`}
                title="Table view"
              >
                <List className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 cursor-pointer ${viewMode === 'grid' ? 'bg-[#172B42] text-white dark:bg-[#F59E0B] dark:text-[#101720]' : 'bg-surface text-muted-ink'}`}
                title="Grid view"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
            </div>
            <button type="button" onClick={() => setShowCreate(true)} className="erp-btn-primary">
              <Plus className="h-4 w-4" /> New Project
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <KpiCard compact label="Projects" value={projects.length} />
        <KpiCard compact label="Contract Value" value={formatINRCompact(totalContract)} tone="accent" />
        <KpiCard compact label="Approved Budget" value={formatINRCompact(totalBudget)} tone="info" />
        <KpiCard compact label="Delayed" value={delayedCount} tone={delayedCount > 0 ? 'danger' : 'success'} />
      </div>

      {viewMode === 'table' ? (
        <DataTable title="Construction Projects" data={projects} columns={columns} onRowClick={(p) => navigate(`/projects/${p.id}`)} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {projects.map((p) => (
            <div
              key={p.id}
              onClick={() => navigate(`/projects/${p.id}`)}
              className="erp-card p-3.5 hover:border-[#F59E0B] transition-all cursor-pointer flex flex-col justify-between gap-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-mono-tech text-[10.5px] text-muted-ink">{p.referenceNumber} • {p.city}</div>
                  <div className="text-[14px] font-bold text-primary-ink truncate">{p.name}</div>
                  <div className="text-[11px] text-muted-ink truncate">{clientMap.get(p.clientId) ?? '—'}</div>
                </div>
                <StatusBadge status={p.status} />
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs bg-surface-elevated rounded p-2 border border-default">
                <div>
                  <div className="text-[10px] text-muted-ink uppercase">Contract</div>
                  <div className="font-semibold tabular-nums">{formatINRCompact(p.revisedContractValue)}</div>
                </div>
                <div>
                  <div className="text-[10px] text-muted-ink uppercase">Completion</div>
                  <div className="font-semibold">{formatDate(p.plannedCompletionDate)}</div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-muted-ink">Physical Progress</span>
                  <span className="font-bold tabular-nums">{p.actualProgress}% (Plan {p.plannedProgress}%)</span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${p.actualProgress}%`,
                      backgroundColor: p.scheduleStatus === 'Delayed' ? '#DC2626' : '#F59E0B',
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title="Create Construction Project"
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setShowCreate(false)} className="erp-btn-secondary">Cancel</button>
            <button type="button" onClick={handleCreate} className="erp-btn-primary">Create Project</button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-[11.5px] font-medium text-muted-ink mb-1">Project Name *</label>
            <input className="erp-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g., Velavan Residency Phase II" />
          </div>
          <div>
            <label className="block text-[11.5px] font-medium text-muted-ink mb-1">Client *</label>
            <select className="erp-input" value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })}>
              <option value="">Select Client</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.companyName || c.fullName}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11.5px] font-medium text-muted-ink mb-1">Project Type</label>
            <select className="erp-input" value={form.projectType} onChange={(e) => setForm({ ...form, projectType: e.target.value as any })}>
              {PROJECT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11.5px] font-medium text-muted-ink mb-1">Contract Type</label>
            <select className="erp-input" value={form.contractType} onChange={(e) => setForm({ ...form, contractType: e.target.value as any })}>
              {CONTRACT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11.5px] font-medium text-muted-ink mb-1">City</label>
            <select className="erp-input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value as any })}>
              {TAMIL_NADU_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11.5px] font-medium text-muted-ink mb-1">Contract Value (₹)</label>
            <input type="number" className="erp-input" value={form.originalContractValue} onChange={(e) => setForm({ ...form, originalContractValue: Number(e.target.value) })} />
          </div>
          <div>
            <label className="block text-[11.5px] font-medium text-muted-ink mb-1">Original Budget (₹)</label>
            <input type="number" className="erp-input" value={form.originalBudget} onChange={(e) => setForm({ ...form, originalBudget: Number(e.target.value) })} />
          </div>
          <div>
            <label className="block text-[11.5px] font-medium text-muted-ink mb-1">Planned Start</label>
            <input type="date" className="erp-input" value={form.plannedStartDate} onChange={(e) => setForm({ ...form, plannedStartDate: e.target.value })} />
          </div>
          <div>
            <label className="block text-[11.5px] font-medium text-muted-ink mb-1">Planned Completion</label>
            <input type="date" className="erp-input" value={form.plannedCompletionDate} onChange={(e) => setForm({ ...form, plannedCompletionDate: e.target.value })} />
          </div>
          <div>
            <label className="block text-[11.5px] font-medium text-muted-ink mb-1">Built-up Area (sqft)</label>
            <input type="number" className="erp-input" value={form.builtUpArea} onChange={(e) => setForm({ ...form, builtUpArea: Number(e.target.value) })} />
          </div>
          <div>
            <label className="block text-[11.5px] font-medium text-muted-ink mb-1">Status</label>
            <select className="erp-input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as any })}>
              {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
      </Modal>
    </div>
  )
}
