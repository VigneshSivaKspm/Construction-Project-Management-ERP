import { useMemo } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  HardHat,
  IndianRupee,
  PackageX,
  Receipt,
  ShieldAlert,
  ShoppingCart,
  TrendingUp,
  Wrench,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { db } from '@/database/db'
import { useAppStore } from '@/stores/appStore'
import { KpiCard } from '@/components/common/KpiCard'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { deriveStockSummaries } from '@/services/business/calculations'
import { formatDate, formatINRCompact, sumMoney } from '@/utils/format'

const CHART_COLORS = ['#172B42', '#F59E0B', '#304B63', '#15803D', '#2563EB', '#DC2626', '#7C3AED']

export function DashboardPage() {
  const navigate = useNavigate()
  const activeProjectId = useAppStore((s) => s.activeProjectId)
  const activeBranchId = useAppStore((s) => s.activeBranchId)

  const projectsAll = useLiveQuery(() => db.projects.toArray(), [], [])
  const sitesAll = useLiveQuery(() => db.sites.toArray(), [], [])
  const budgetsAll = useLiveQuery(() => db.budgets.toArray(), [], [])
  const posAll = useLiveQuery(() => db.purchaseOrders.toArray(), [], [])
  const invoicesAll = useLiveQuery(() => db.invoices.toArray(), [], [])
  const attendanceAll = useLiveQuery(() => db.attendance.toArray(), [], [])
  const reqsAll = useLiveQuery(() => db.requisitions.toArray(), [], [])
  const materialsAll = useLiveQuery(() => db.materials.toArray(), [], [])
  const stockTxnsAll = useLiveQuery(() => db.stockTransactions.toArray(), [], [])
  const milestonesAll = useLiveQuery(() => db.milestones.toArray(), [], [])
  const contractorBillsAll = useLiveQuery(() => db.contractorBills.toArray(), [], [])
  const equipmentAll = useLiveQuery(() => db.equipment.toArray(), [], [])
  const ncrsAll = useLiveQuery(() => db.ncrs.toArray(), [], [])
  const safetyAll = useLiveQuery(() => db.safetyRecords.toArray(), [], [])
  const paymentsAll = useLiveQuery(() => db.payments.toArray(), [], [])
  const dprsAll = useLiveQuery(() => db.dailyProgress.toArray(), [], [])
  const activitiesAll = useLiveQuery(() => db.activityLogs.toArray(), [], [])

  const projects = useMemo(() => {
    return projectsAll.filter((p) => {
      if (activeBranchId !== 'all' && p.branchId !== activeBranchId) return false
      if (activeProjectId !== 'all' && p.id !== activeProjectId) return false
      return true
    })
  }, [projectsAll, activeProjectId, activeBranchId])

  const projectIds = useMemo(() => new Set(projects.map((p) => p.id)), [projects])

  const stats = useMemo(() => {
    const active = projects.filter((p) => ['In progress', 'Mobilization', 'Delayed', 'Approved'].includes(p.status)).length
    const onSchedule = projects.filter((p) => p.scheduleStatus === 'On schedule' || p.scheduleStatus === 'Ahead').length
    const delayed = projects.filter((p) => p.scheduleStatus === 'Delayed' || p.status === 'Delayed').length
    const completed = projects.filter((p) => p.status === 'Completed' || p.status === 'Handed over').length

    const contractVal = sumMoney(projects.map((p) => p.revisedContractValue || p.originalContractValue))
    const relBudgets = budgetsAll.filter((b) => projectIds.has(b.projectId))
    const totalBudget = sumMoney(relBudgets.map((b) => b.revisedBudget))
    const actualSpend = sumMoney(relBudgets.map((b) => b.actualCost))
    const committed = sumMoney(relBudgets.map((b) => b.openCommitments))

    const relInvoices = invoicesAll.filter((i) => projectIds.has(i.projectId) && i.status !== 'Cancelled' && i.status !== 'Reversed')
    const receivables = sumMoney(relInvoices.map((i) => Math.max(0, i.totalAmount - i.paidAmount)))

    const relSites = sitesAll.filter((s) => projectIds.has(s.projectId) && s.status === 'Active')
    const latestAttDate = attendanceAll.reduce((m, a) => (a.date > m ? a.date : m), '')
    const todayLabour = attendanceAll.filter(
      (a) => a.date === latestAttDate && projectIds.has(a.projectId) && a.status !== 'Absent'
    ).length

    const pendingReqs = reqsAll.filter((r) => projectIds.has(r.projectId) && (r.status === 'Submitted' || r.status === 'Under review')).length
    const openPOs = posAll.filter((po) => projectIds.has(po.projectId) && !['Fully received', 'Closed', 'Cancelled'].includes(po.status)).length

    const stockSums = deriveStockSummaries(stockTxnsAll)
    const matTotals = new Map<string, number>()
    for (const s of stockSums) matTotals.set(s.materialId, (matTotals.get(s.materialId) ?? 0) + s.closingQty)
    const lowStock = materialsAll.filter((m) => (matTotals.get(m.id) ?? 0) <= m.reorderLevel).length

    const upcomingMs = milestonesAll.filter((m) => projectIds.has(m.projectId) && (m.status === 'Due' || m.status === 'Upcoming')).length
    const pendingCB = contractorBillsAll.filter((c) => projectIds.has(c.projectId) && c.status !== 'Paid' && c.status !== 'Rejected').length
    const maintEqp = equipmentAll.filter((e) => e.status === 'Under maintenance' || e.status === 'Breakdown').length
    const openNcr = ncrsAll.filter((n) => projectIds.has(n.projectId) && n.status !== 'Closed').length
    const openSafety = safetyAll.filter((s) => projectIds.has(s.projectId) && s.recordType === 'Observation' && s.status !== 'Closed').length

    return {
      total: projects.length, active, onSchedule, delayed, completed,
      contractVal, totalBudget, actualSpend, committed, receivables,
      todayLabour, activeSites: relSites.length,
      pendingReqs, openPOs, lowStock, upcomingMs, pendingCB, maintEqp, openNcr, openSafety,
    }
  }, [projects, projectIds, budgetsAll, invoicesAll, sitesAll, attendanceAll, reqsAll, posAll, stockTxnsAll, materialsAll, milestonesAll, contractorBillsAll, equipmentAll, ncrsAll, safetyAll])

  // Charts derived from live data
  const progressChartData = useMemo(
    () =>
      projects.slice(0, 8).map((p) => ({
        name: p.name.split(' ').slice(0, 2).join(' '),
        Planned: p.plannedProgress,
        Actual: p.actualProgress,
      })),
    [projects]
  )

  const budgetChartData = useMemo(
    () =>
      projects.slice(0, 8).map((p) => {
        const pb = budgetsAll.filter((b) => b.projectId === p.id)
        return {
          name: p.name.split(' ').slice(0, 2).join(' '),
          Budget: Math.round(sumMoney(pb.map((b) => b.revisedBudget)) / 100000),
          Actual: Math.round(sumMoney(pb.map((b) => b.actualCost)) / 100000),
        }
      }),
    [projects, budgetsAll]
  )

  const statusDistribution = useMemo(() => {
    const map = new Map<string, number>()
    projects.forEach((p) => map.set(p.status, (map.get(p.status) ?? 0) + 1))
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }))
  }, [projects])

  const cashFlowData = useMemo(() => {
    const byMonth = new Map<string, { month: string; Inflow: number; Outflow: number }>()
    paymentsAll
      .filter((p) => !p.projectId || projectIds.has(p.projectId))
      .forEach((p) => {
        const m = p.paymentDate.slice(0, 7)
        const entry = byMonth.get(m) ?? { month: m, Inflow: 0, Outflow: 0 }
        if (p.direction === 'INFLOW') entry.Inflow += Math.round(p.amount / 100000)
        else entry.Outflow += Math.round(p.amount / 100000)
        byMonth.set(m, entry)
      })
    return Array.from(byMonth.values()).sort((a, b) => a.month.localeCompare(b.month))
  }, [paymentsAll, projectIds])

  const costByCategory = useMemo(() => {
    const map = new Map<string, number>()
    budgetsAll
      .filter((b) => projectIds.has(b.projectId))
      .forEach((b) => map.set(b.category, (map.get(b.category) ?? 0) + Math.round(b.actualCost / 100000)))
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }))
  }, [budgetsAll, projectIds])

  const upcomingMilestones = useMemo(
    () =>
      milestonesAll
        .filter((m) => projectIds.has(m.projectId) && m.status !== 'Completed' && m.status !== 'Approved')
        .sort((a, b) => a.plannedDate.localeCompare(b.plannedDate))
        .slice(0, 6),
    [milestonesAll, projectIds]
  )

  const recentDprs = useMemo(
    () =>
      dprsAll
        .filter((d) => projectIds.has(d.projectId))
        .sort((a, b) => b.reportDate.localeCompare(a.reportDate))
        .slice(0, 5),
    [dprsAll, projectIds]
  )

  return (
    <div>
      <PageHeader
        title="Executive Construction Dashboard"
        subtitle="Live portfolio KPIs, cost performance, site progress, and operational alerts — derived from IndexedDB"
        actions={
          <>
            <button type="button" onClick={() => navigate('/planning/gantt')} className="erp-btn-secondary">
              <Calendar className="h-3.5 w-3.5" /> Gantt Schedule
            </button>
            <button type="button" onClick={() => navigate('/finance/cost-control')} className="erp-btn-primary">
              <TrendingUp className="h-3.5 w-3.5" /> EVM & Cost Control
            </button>
          </>
        }
      />

      {/* Primary KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 mb-3">
        <KpiCard label="Total Projects" value={stats.total} sublabel={`${stats.active} active`} icon={<Building2 className="h-4 w-4" />} to="/projects" />
        <KpiCard label="On Schedule" value={stats.onSchedule} sublabel={`${stats.completed} completed`} tone="success" icon={<CheckCircle2 className="h-4 w-4" />} to="/projects?status=active" />
        <KpiCard label="Delayed" value={stats.delayed} sublabel="Needs recovery plan" tone={stats.delayed > 0 ? 'danger' : 'success'} icon={<AlertTriangle className="h-4 w-4" />} to="/planning/gantt" />
        <KpiCard label="Contract Value" value={formatINRCompact(stats.contractVal)} sublabel="Incl. approved variations" tone="accent" icon={<IndianRupee className="h-4 w-4" />} to="/finance" />
        <KpiCard label="Actual Spend" value={formatINRCompact(stats.actualSpend)} sublabel={`of ${formatINRCompact(stats.totalBudget)} budget`} tone="info" icon={<TrendingUp className="h-4 w-4" />} to="/finance/budgets" />
        <KpiCard label="Receivables" value={formatINRCompact(stats.receivables)} sublabel="Client outstanding" tone="warning" icon={<Receipt className="h-4 w-4" />} to="/finance/receivables" />
      </div>

      {/* Secondary Operational KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 mb-4">
        <KpiCard compact label="Active Sites" value={stats.activeSites} to="/sites" icon={<HardHat className="h-3.5 w-3.5" />} />
        <KpiCard compact label="Labour Today" value={stats.todayLabour} to="/workforce/attendance" />
        <KpiCard compact label="Pending PRs" value={stats.pendingReqs} tone="warning" to="/procurement/requisitions" icon={<ShoppingCart className="h-3.5 w-3.5" />} />
        <KpiCard compact label="Open POs" value={stats.openPOs} to="/procurement/purchase-orders" />
        <KpiCard compact label="Low Stock" value={stats.lowStock} tone={stats.lowStock > 0 ? 'danger' : 'success'} to="/inventory/low-stock" icon={<PackageX className="h-3.5 w-3.5" />} />
        <KpiCard compact label="Maint. Eqp" value={stats.maintEqp} tone="warning" to="/equipment/maintenance" icon={<Wrench className="h-3.5 w-3.5" />} />
        <KpiCard compact label="Open NCRs" value={stats.openNcr} tone={stats.openNcr > 0 ? 'danger' : 'success'} to="/quality/ncr" />
        <KpiCard compact label="Safety Obs" value={stats.openSafety} tone="warning" to="/safety/observations" icon={<ShieldAlert className="h-3.5 w-3.5" />} />
      </div>

      {/* Main Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-4">
        <div className="erp-card p-3.5">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-primary-ink">Planned vs Actual Progress (%)</h3>
            <span className="text-[10.5px] text-muted-ink">Active Portfolio</span>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={progressChartData} margin={{ top: 5, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', fontSize: 11 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="Planned" fill="#304B63" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Actual" fill="#F59E0B" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="erp-card p-3.5">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-primary-ink">Budget vs Actual Expenditure (₹ Lakhs)</h3>
            <span className="text-[10.5px] text-muted-ink">Committed: {formatINRCompact(stats.committed)}</span>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={budgetChartData} margin={{ top: 5, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', fontSize: 11 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="Budget" fill="#172B42" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Actual" fill="#15803D" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-4">
        <div className="erp-card p-3.5">
          <h3 className="text-xs font-bold uppercase tracking-wide text-primary-ink mb-2">Cash Flow (₹ Lakhs)</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={cashFlowData} margin={{ top: 5, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', fontSize: 11 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Area type="monotone" dataKey="Inflow" stroke="#15803D" fill="#15803D" fillOpacity={0.18} />
                <Area type="monotone" dataKey="Outflow" stroke="#DC2626" fill="#DC2626" fillOpacity={0.15} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="erp-card p-3.5">
          <h3 className="text-xs font-bold uppercase tracking-wide text-primary-ink mb-2">Project Status Distribution</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={42} outerRadius={72} paddingAngle={2}>
                  {statusDistribution.map((_, idx) => (
                    <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', fontSize: 11 }} />
                <Legend wrapperStyle={{ fontSize: 10 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="erp-card p-3.5">
          <h3 className="text-xs font-bold uppercase tracking-wide text-primary-ink mb-2">Cost Breakdown by Category (₹ L)</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={costByCategory} layout="vertical" margin={{ top: 5, right: 12, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis type="number" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                <YAxis dataKey="name" type="category" width={86} tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', fontSize: 11 }} />
                <Bar dataKey="value" fill="#D97706" radius={[0, 3, 3, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Operational Widgets Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Active Project Overview */}
        <div className="erp-card p-3.5 lg:col-span-2">
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wide text-primary-ink">Active Projects Overview</h3>
            <button type="button" onClick={() => navigate('/projects')} className="text-[11px] font-medium text-[#D97706] hover:underline cursor-pointer">
              View all projects →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="border-b border-default text-[10.5px] uppercase text-muted-ink">
                <tr>
                  <th className="py-1.5 pr-2">Project</th>
                  <th className="py-1.5 px-2">City</th>
                  <th className="py-1.5 px-2">Contract</th>
                  <th className="py-1.5 px-2 w-36">Progress</th>
                  <th className="py-1.5 pl-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {projects.slice(0, 6).map((p) => (
                  <tr key={p.id} onClick={() => navigate(`/projects/${p.id}`)} className="hover:bg-surface-elevated cursor-pointer">
                    <td className="py-2 pr-2">
                      <div className="font-semibold text-primary-ink">{p.name}</div>
                      <div className="text-[10.5px] font-mono-tech text-muted-ink">{p.referenceNumber}</div>
                    </td>
                    <td className="py-2 px-2 text-muted-ink">{p.city}</td>
                    <td className="py-2 px-2 tabular-nums font-medium">{formatINRCompact(p.revisedContractValue)}</td>
                    <td className="py-2 px-2">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${p.actualProgress}%`,
                              backgroundColor: p.scheduleStatus === 'Delayed' ? '#DC2626' : '#F59E0B',
                            }}
                          />
                        </div>
                        <span className="tabular-nums text-[11px] font-semibold w-9 text-right">{p.actualProgress}%</span>
                      </div>
                    </td>
                    <td className="py-2 pl-2"><StatusBadge status={p.scheduleStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Upcoming Milestones & Activity */}
        <div className="space-y-3">
          <div className="erp-card p-3.5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold uppercase tracking-wide text-primary-ink flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#F59E0B]" /> Upcoming Milestones
              </h3>
              <button type="button" onClick={() => navigate('/planning/milestones')} className="text-[11px] text-[#D97706] hover:underline cursor-pointer">
                All
              </button>
            </div>
            <div className="space-y-2">
              {upcomingMilestones.map((m) => (
                <div key={m.id} className="flex items-center justify-between gap-2 text-xs border-b border-default pb-1.5 last:border-0 last:pb-0">
                  <div className="min-w-0">
                    <div className="font-medium text-primary-ink truncate">{m.name}</div>
                    <div className="text-[10.5px] text-muted-ink">{formatDate(m.plannedDate)}</div>
                  </div>
                  <StatusBadge status={m.status} />
                </div>
              ))}
            </div>
          </div>

          <div className="erp-card p-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wide text-primary-ink mb-2">Recent Daily Reports</h3>
            <div className="space-y-2">
              {recentDprs.map((d) => (
                <div key={d.id} onClick={() => navigate('/site-operations/daily-progress')} className="flex items-center justify-between gap-2 text-xs cursor-pointer hover:bg-surface-elevated p-1 -mx-1 rounded">
                  <div className="min-w-0">
                    <div className="font-medium truncate">{d.referenceNumber} • {d.activitiesSummary}</div>
                    <div className="text-[10.5px] text-muted-ink">{formatDate(d.reportDate)} • {d.labourCount} workers</div>
                  </div>
                  <StatusBadge status={d.status} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity Log Strip */}
      <div className="erp-card p-3.5 mt-3">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-bold uppercase tracking-wide text-primary-ink">Recent System Activity</h3>
          <button type="button" onClick={() => navigate('/activity')} className="text-[11px] text-[#D97706] hover:underline cursor-pointer">
            Activity Centre →
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {activitiesAll.slice(-4).reverse().map((a) => (
            <div key={a.id} className="rounded border border-default bg-surface-elevated p-2 text-xs">
              <div className="font-semibold text-primary-ink truncate">{a.description}</div>
              <div className="text-[10.5px] text-muted-ink mt-0.5">{a.userName} ({a.role})</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
