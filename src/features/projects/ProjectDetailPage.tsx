import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Calendar, FileText, HardHat, IndianRupee } from 'lucide-react'
import { db } from '@/database/db'
import { PageHeader } from '@/components/common/PageHeader'
import { KpiCard } from '@/components/common/KpiCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { calcEVM, calcProjectProfitability } from '@/services/business/calculations'
import { formatDate, formatINR, formatINRCompact, sumMoney } from '@/utils/format'

const TABS = [
  'Overview', 'Sites', 'BOQ', 'Schedule & Milestones', 'Daily Progress',
  'Budgets & EVM', 'Invoices & RA Bills', 'Variations', 'Quality & Safety', 'Documents',
] as const

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [tab, setTab] = useState<(typeof TABS)[number]>('Overview')

  const project = useLiveQuery(() => (id ? db.projects.get(id) : undefined), [id])
  const client = useLiveQuery(() => (project ? db.clients.get(project.clientId) : undefined), [project?.clientId])
  const sites = useLiveQuery(() => (id ? db.sites.where('projectId').equals(id).toArray() : []), [id], [])
  const boq = useLiveQuery(() => (id ? db.boqItems.where('projectId').equals(id).toArray() : []), [id], [])
  const milestones = useLiveQuery(() => (id ? db.milestones.where('projectId').equals(id).toArray() : []), [id], [])
  const dprs = useLiveQuery(() => (id ? db.dailyProgress.where('projectId').equals(id).toArray() : []), [id], [])
  const budgets = useLiveQuery(() => (id ? db.budgets.where('projectId').equals(id).toArray() : []), [id], [])
  const invoices = useLiveQuery(() => (id ? db.invoices.where('projectId').equals(id).toArray() : []), [id], [])
  const raBills = useLiveQuery(() => (id ? db.raBills.where('projectId').equals(id).toArray() : []), [id], [])
  const variations = useLiveQuery(() => (id ? db.variations.where('projectId').equals(id).toArray() : []), [id], [])
  const qis = useLiveQuery(() => (id ? db.qualityInspections.where('projectId').equals(id).toArray() : []), [id], [])
  const ncrs = useLiveQuery(() => (id ? db.ncrs.where('projectId').equals(id).toArray() : []), [id], [])
  const safety = useLiveQuery(() => (id ? db.safetyRecords.where('projectId').equals(id).toArray() : []), [id], [])
  const docs = useLiveQuery(() => (id ? db.documents.where('projectId').equals(id).toArray() : []), [id], [])

  if (!project) {
    return (
      <div className="erp-card p-8 text-center">
        <div className="text-sm font-semibold mb-2">Project not found or loading...</div>
        <button type="button" onClick={() => navigate('/projects')} className="erp-btn-secondary">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Projects
        </button>
      </div>
    )
  }

  const totalBudget = sumMoney(budgets.map((b) => b.revisedBudget)) || project.originalBudget
  const actualCost = sumMoney(budgets.map((b) => b.actualCost))
  const evm = calcEVM(totalBudget, project.plannedProgress, project.actualProgress, actualCost)
  const profit = calcProjectProfitability({
    originalContractValue: project.originalContractValue,
    approvedVariations: project.approvedVariations,
    recognizedCost: actualCost,
    forecastFinalCost: evm.eac ?? totalBudget,
  })

  return (
    <div>
      <button
        type="button"
        onClick={() => navigate('/projects')}
        className="text-xs text-muted-ink hover:text-primary-ink inline-flex items-center gap-1 mb-2 cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to All Projects
      </button>

      <PageHeader
        title={`${project.referenceNumber} — ${project.name}`}
        subtitle={`${project.projectType} • ${project.city}, Tamil Nadu • Client: ${client?.companyName ?? '—'}`}
        badge={<StatusBadge status={project.status} />}
        actions={
          <>
            <button type="button" onClick={() => navigate('/planning/gantt')} className="erp-btn-secondary">
              <Calendar className="h-3.5 w-3.5" /> Gantt Chart
            </button>
            <button type="button" onClick={() => navigate('/finance/cost-control')} className="erp-btn-primary">
              <IndianRupee className="h-3.5 w-3.5" /> Cost Control
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-4">
        <KpiCard compact label="Revised Contract" value={formatINRCompact(project.revisedContractValue)} tone="accent" />
        <KpiCard compact label="Approved Budget" value={formatINRCompact(totalBudget)} tone="info" />
        <KpiCard compact label="Actual Cost (AC)" value={formatINRCompact(actualCost)} />
        <KpiCard compact label="Physical Progress" value={`${project.actualProgress}%`} sublabel={`Plan ${project.plannedProgress}%`} tone={project.scheduleStatus === 'Delayed' ? 'danger' : 'success'} />
        <KpiCard compact label="CPI / SPI" value={`${evm.cpi ?? 'N/A'} / ${evm.spi ?? 'N/A'}`} sublabel={`EAC ${evm.eac ? formatINRCompact(evm.eac) : 'N/A'}`} />
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto gap-1 border-b border-default mb-4">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-3 py-2 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
              tab === t
                ? 'border-[#F59E0B] text-primary-ink'
                : 'border-transparent text-muted-ink hover:text-primary-ink'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          <div className="erp-card p-4 lg:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wide">Project Technical & Contract Profile</h3>
            <p className="text-xs text-muted-ink">{project.description}</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs pt-2 border-t border-default">
              <div><div className="text-[10.5px] text-muted-ink uppercase">Contract Type</div><div className="font-semibold">{project.contractType}</div></div>
              <div><div className="text-[10.5px] text-muted-ink uppercase">Project Manager</div><div className="font-semibold">{project.projectManager}</div></div>
              <div><div className="text-[10.5px] text-muted-ink uppercase">Site Engineer</div><div className="font-semibold">{project.siteEngineer}</div></div>
              <div><div className="text-[10.5px] text-muted-ink uppercase">Built-up Area</div><div className="font-semibold tabular-nums">{project.builtUpArea.toLocaleString('en-IN')} sqft</div></div>
              <div><div className="text-[10.5px] text-muted-ink uppercase">Floors / Blocks</div><div className="font-semibold">{project.floors} Floors / {project.blocks} Block(s)</div></div>
              <div><div className="text-[10.5px] text-muted-ink uppercase">Retention %</div><div className="font-semibold">{project.retentionPercentage}%</div></div>
              <div><div className="text-[10.5px] text-muted-ink uppercase">Planned Start</div><div className="font-semibold">{formatDate(project.plannedStartDate)}</div></div>
              <div><div className="text-[10.5px] text-muted-ink uppercase">Planned Finish</div><div className="font-semibold">{formatDate(project.plannedCompletionDate)}</div></div>
              <div><div className="text-[10.5px] text-muted-ink uppercase">Schedule Status</div><StatusBadge status={project.scheduleStatus} /></div>
            </div>
          </div>

          <div className="erp-card p-4 space-y-2.5 text-xs">
            <h3 className="text-xs font-bold uppercase tracking-wide">Forecast Profitability Snapshot</h3>
            <div className="flex justify-between py-1 border-b border-default"><span>Original Contract</span><span className="tabular-nums font-medium">{formatINR(project.originalContractValue)}</span></div>
            <div className="flex justify-between py-1 border-b border-default"><span>Approved Variations</span><span className="tabular-nums font-medium">{formatINR(project.approvedVariations)}</span></div>
            <div className="flex justify-between py-1 border-b border-default"><span>Revised Contract</span><span className="tabular-nums font-bold">{formatINR(profit.revisedContractValue)}</span></div>
            <div className="flex justify-between py-1 border-b border-default"><span>Forecast Final Cost (EAC)</span><span className="tabular-nums font-medium">{evm.eac ? formatINR(evm.eac) : 'N/A'}</span></div>
            <div className="flex justify-between py-1 border-b border-default"><span>Forecast Profit</span><span className={`tabular-nums font-bold ${profit.forecastProfit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>{formatINR(profit.forecastProfit)}</span></div>
            <div className="flex justify-between py-1"><span>Forecast Margin</span><span className="tabular-nums font-bold">{profit.forecastMarginPct !== null ? `${profit.forecastMarginPct}%` : 'N/A'}</span></div>
          </div>
        </div>
      )}

      {tab === 'Sites' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {sites.map((s) => (
            <div key={s.id} className="erp-card p-3.5 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <div className="font-bold text-primary-ink flex items-center gap-1.5"><HardHat className="h-4 w-4 text-[#F59E0B]" /> {s.name}</div>
                <StatusBadge status={s.status} />
              </div>
              <div className="text-muted-ink">{s.workZone} • Engineer: {s.siteEngineer} • Labour: {s.labourCount}</div>
              <div className="text-[11px]">Current Activity: <span className="font-medium">{s.currentActivity}</span></div>
            </div>
          ))}
        </div>
      )}

      {tab === 'BOQ' && (
        <div className="erp-card overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-surface-elevated border-b border-default text-[10.5px] uppercase text-muted-ink">
              <tr><th className="p-2.5">Code</th><th className="p-2.5">Description</th><th className="p-2.5">Unit</th><th className="p-2.5">Qty</th><th className="p-2.5">Rate</th><th className="p-2.5">Amount</th><th className="p-2.5">Executed</th><th className="p-2.5">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {boq.map((b) => (
                <tr key={b.id}><td className="p-2.5 font-mono-tech">{b.itemCode}</td><td className="p-2.5">{b.description}</td><td className="p-2.5">{b.unit}</td><td className="p-2.5 tabular-nums">{b.revisedQty}</td><td className="p-2.5 tabular-nums">{formatINR(b.unitRate)}</td><td className="p-2.5 tabular-nums font-medium">{formatINR(b.contractAmount)}</td><td className="p-2.5 tabular-nums">{b.executedQty}</td><td className="p-2.5"><StatusBadge status={b.status} /></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'Schedule & Milestones' && (
        <div className="erp-card overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-surface-elevated border-b border-default text-[10.5px] uppercase text-muted-ink">
              <tr><th className="p-2.5">Ref</th><th className="p-2.5">Milestone</th><th className="p-2.5">Planned</th><th className="p-2.5">Billing %</th><th className="p-2.5">Amount</th><th className="p-2.5">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {milestones.map((m) => (
                <tr key={m.id}><td className="p-2.5 font-mono-tech">{m.referenceNumber}</td><td className="p-2.5 font-medium">{m.name}</td><td className="p-2.5">{formatDate(m.plannedDate)}</td><td className="p-2.5 tabular-nums">{m.billingPercentage}%</td><td className="p-2.5 tabular-nums">{formatINR(m.billingAmount)}</td><td className="p-2.5"><StatusBadge status={m.status} /></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'Daily Progress' && (
        <div className="erp-card overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-surface-elevated border-b border-default text-[10.5px] uppercase text-muted-ink">
              <tr><th className="p-2.5">DPR #</th><th className="p-2.5">Date</th><th className="p-2.5">Engineer</th><th className="p-2.5">Labour</th><th className="p-2.5">Activities</th><th className="p-2.5">Progress</th><th className="p-2.5">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {dprs.map((d) => (
                <tr key={d.id}><td className="p-2.5 font-mono-tech">{d.referenceNumber}</td><td className="p-2.5">{formatDate(d.reportDate)}</td><td className="p-2.5">{d.engineerName}</td><td className="p-2.5 tabular-nums">{d.labourCount}</td><td className="p-2.5">{d.activitiesSummary}</td><td className="p-2.5 tabular-nums">{d.progressPct}%</td><td className="p-2.5"><StatusBadge status={d.status} /></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'Budgets & EVM' && (
        <div className="erp-card overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-surface-elevated border-b border-default text-[10.5px] uppercase text-muted-ink">
              <tr><th className="p-2.5">Code</th><th className="p-2.5">Category</th><th className="p-2.5">Revised Budget</th><th className="p-2.5">Actual Cost</th><th className="p-2.5">Committed</th><th className="p-2.5">Remaining</th></tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {budgets.map((b) => (
                <tr key={b.id}><td className="p-2.5 font-mono-tech">{b.costCode}</td><td className="p-2.5 font-medium">{b.category}</td><td className="p-2.5 tabular-nums">{formatINR(b.revisedBudget)}</td><td className="p-2.5 tabular-nums">{formatINR(b.actualCost)}</td><td className="p-2.5 tabular-nums">{formatINR(b.openCommitments)}</td><td className="p-2.5 tabular-nums">{formatINR(b.revisedBudget - b.actualCost)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'Invoices & RA Bills' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div className="erp-card p-3.5 text-xs">
            <h4 className="font-bold uppercase mb-2">Running Account Bills ({raBills.length})</h4>
            {raBills.map((r) => (
              <div key={r.id} className="flex justify-between py-1.5 border-b border-default"><span>{r.referenceNumber} ({r.billingPeriod})</span><span className="tabular-nums font-medium">{formatINR(r.netPayable)} <StatusBadge status={r.status} className="ml-1" /></span></div>
            ))}
          </div>
          <div className="erp-card p-3.5 text-xs">
            <h4 className="font-bold uppercase mb-2">Client Invoices ({invoices.length})</h4>
            {invoices.map((i) => (
              <div key={i.id} className="flex justify-between py-1.5 border-b border-default"><span>{i.referenceNumber}</span><span className="tabular-nums font-medium">{formatINR(i.totalAmount)} <StatusBadge status={i.status} className="ml-1" /></span></div>
            ))}
          </div>
        </div>
      )}

      {tab === 'Variations' && (
        <div className="erp-card overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-surface-elevated border-b border-default text-[10.5px] uppercase text-muted-ink">
              <tr><th className="p-2.5">VO #</th><th className="p-2.5">Type</th><th className="p-2.5">Description</th><th className="p-2.5">Contract Impact</th><th className="p-2.5">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {variations.map((v) => (
                <tr key={v.id}><td className="p-2.5 font-mono-tech">{v.referenceNumber}</td><td className="p-2.5">{v.variationType}</td><td className="p-2.5">{v.description}</td><td className="p-2.5 tabular-nums font-medium">{formatINR(v.contractValueImpact)}</td><td className="p-2.5"><StatusBadge status={v.status} /></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'Quality & Safety' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
          <div className="erp-card p-3.5">
            <h4 className="font-bold uppercase mb-2">Quality Inspections ({qis.length}) & NCRs ({ncrs.length})</h4>
            {qis.map((q) => <div key={q.id} className="flex justify-between py-1.5 border-b border-default"><span>{q.referenceNumber} — {q.inspectionType}</span><StatusBadge status={q.status} /></div>)}
          </div>
          <div className="erp-card p-3.5">
            <h4 className="font-bold uppercase mb-2">Safety Records ({safety.length})</h4>
            {safety.map((s) => <div key={s.id} className="flex justify-between py-1.5 border-b border-default"><span>{s.referenceNumber} — {s.title}</span><StatusBadge status={s.status} /></div>)}
          </div>
        </div>
      )}

      {tab === 'Documents' && (
        <div className="erp-card p-3.5 space-y-2 text-xs">
          {docs.length === 0 ? <div className="text-muted-ink">No documents attached yet.</div> : docs.map((d) => (
            <div key={d.id} className="flex items-center justify-between py-1.5 border-b border-default">
              <div className="flex items-center gap-2"><FileText className="h-4 w-4 text-[#F59E0B]" /><span className="font-medium">{d.title}</span><span className="text-muted-ink">({d.revision})</span></div>
              <StatusBadge status={d.status} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
