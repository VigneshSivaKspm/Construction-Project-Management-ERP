import { useMemo } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { db } from '@/database/db'
import { PageHeader } from '@/components/common/PageHeader'
import { KpiCard } from '@/components/common/KpiCard'
import { calcEVM, calcProjectProfitability } from '@/services/business/calculations'
import { formatINR, formatINRCompact, sumMoney } from '@/utils/format'

export function FinanceOverviewPage() {
  const projects = useLiveQuery(() => db.projects.toArray(), [], [])
  const budgets = useLiveQuery(() => db.budgets.toArray(), [], [])
  const invoices = useLiveQuery(() => db.invoices.toArray(), [], [])
  const supplierBills = useLiveQuery(() => db.supplierBills.toArray(), [], [])
  const contractorBills = useLiveQuery(() => db.contractorBills.toArray(), [], [])
  const payments = useLiveQuery(() => db.payments.toArray(), [], [])
  const retentions = useLiveQuery(() => db.retentions.toArray(), [], [])

  const kpis = useMemo(() => {
    const origContract = sumMoney(projects.map((p) => p.originalContractValue))
    const variations = sumMoney(projects.map((p) => p.approvedVariations))
    const revisedContract = sumMoney(projects.map((p) => p.revisedContractValue))
    const totalInvoiced = sumMoney(invoices.filter((i) => i.status !== 'Cancelled').map((i) => i.totalAmount))
    const totalCollected = sumMoney(payments.filter((p) => p.direction === 'INFLOW' && p.status === 'Confirmed').map((p) => p.amount))
    const receivables = sumMoney(invoices.filter((i) => i.status !== 'Cancelled').map((i) => Math.max(0, i.totalAmount - i.paidAmount)))
    const supPayables = sumMoney(supplierBills.map((s) => Math.max(0, s.totalAmount - s.paidAmount)))
    const conPayables = sumMoney(contractorBills.map((c) => Math.max(0, c.netPayable - c.paidAmount)))
    const totalOutflow = sumMoney(payments.filter((p) => p.direction === 'OUTFLOW' && p.status === 'Confirmed').map((p) => p.amount))
    const actualSpend = sumMoney(budgets.map((b) => b.actualCost))
    const retHeld = sumMoney(retentions.map((r) => Math.max(0, r.amount - r.releasedAmount)))
    return { origContract, variations, revisedContract, totalInvoiced, totalCollected, receivables, supPayables, conPayables, netCash: totalCollected - totalOutflow, actualSpend, retHeld }
  }, [projects, budgets, invoices, supplierBills, contractorBills, payments, retentions])

  const profitabilityRows = useMemo(
    () =>
      projects.map((p) => {
        const pb = budgets.filter((b) => b.projectId === p.id)
        const bac = sumMoney(pb.map((b) => b.revisedBudget)) || p.originalBudget
        const ac = sumMoney(pb.map((b) => b.actualCost))
        const evm = calcEVM(bac, p.plannedProgress, p.actualProgress, ac)
        const prof = calcProjectProfitability({
          originalContractValue: p.originalContractValue,
          approvedVariations: p.approvedVariations,
          recognizedCost: ac,
          forecastFinalCost: evm.eac ?? bac,
        })
        return { project: p, bac, ac, evm, prof }
      }),
    [projects, budgets]
  )

  const chartData = profitabilityRows.slice(0, 8).map((r) => ({
    name: r.project.name.split(' ').slice(0, 2).join(' '),
    Contract: Math.round(r.prof.revisedContractValue / 100000),
    EAC: Math.round((r.evm.eac ?? r.bac) / 100000),
  }))

  return (
    <div>
      <PageHeader
        title="Financial Overview & Cash Position"
        subtitle="Clear separation of contract value, invoiced value, confirmed cash flow, payables, and retention"
      />

      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-3 mb-4">
        <KpiCard compact label="Revised Contract" value={formatINRCompact(kpis.revisedContract)} sublabel={`Var: ${formatINRCompact(kpis.variations)}`} tone="accent" />
        <KpiCard compact label="Total Invoiced" value={formatINRCompact(kpis.totalInvoiced)} tone="info" to="/finance/invoices" />
        <KpiCard compact label="Cash Collected" value={formatINRCompact(kpis.totalCollected)} tone="success" to="/finance/collections" />
        <KpiCard compact label="Receivables" value={formatINRCompact(kpis.receivables)} tone="warning" to="/finance/receivables" />
        <KpiCard compact label="Payables (Sup+Con)" value={formatINRCompact(kpis.supPayables + kpis.conPayables)} tone="danger" to="/finance/supplier-bills" />
        <KpiCard compact label="Net Cash Flow" value={formatINRCompact(kpis.netCash)} sublabel={`Retention: ${formatINRCompact(kpis.retHeld)}`} tone={kpis.netCash >= 0 ? 'success' : 'danger'} />
      </div>

      <div className="erp-card p-3.5 mb-4">
        <h3 className="text-xs font-bold uppercase tracking-wide mb-2">Contract Value vs Forecast Final Cost (EAC) — ₹ Lakhs</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 10, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
              <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', fontSize: 11 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="Contract" fill="#172B42" radius={[3, 3, 0, 0]} />
              <Bar dataKey="EAC" fill="#F59E0B" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="erp-card overflow-x-auto">
        <div className="px-3.5 py-2.5 border-b border-default bg-surface-elevated text-xs font-bold uppercase">
          Project Profitability & Forecast Summary
        </div>
        <table className="w-full text-xs text-left">
          <thead className="border-b border-default text-[10.5px] uppercase text-muted-ink">
            <tr>
              <th className="p-2.5">Project</th>
              <th className="p-2.5">Revised Contract</th>
              <th className="p-2.5">BAC</th>
              <th className="p-2.5">Actual Cost</th>
              <th className="p-2.5">Forecast EAC</th>
              <th className="p-2.5">Forecast Profit</th>
              <th className="p-2.5">Margin %</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {profitabilityRows.map((r) => (
              <tr key={r.project.id} className="hover:bg-surface-elevated">
                <td className="p-2.5 font-semibold">{r.project.name}</td>
                <td className="p-2.5 tabular-nums">{formatINR(r.prof.revisedContractValue)}</td>
                <td className="p-2.5 tabular-nums">{formatINR(r.bac)}</td>
                <td className="p-2.5 tabular-nums">{formatINR(r.ac)}</td>
                <td className="p-2.5 tabular-nums">{r.evm.eac !== null ? formatINR(r.evm.eac) : 'N/A'}</td>
                <td className={`p-2.5 tabular-nums font-bold ${r.prof.forecastProfit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                  {formatINR(r.prof.forecastProfit)}
                </td>
                <td className="p-2.5 tabular-nums font-semibold">
                  {r.prof.forecastMarginPct !== null ? `${r.prof.forecastMarginPct}%` : 'N/A'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function CostControlEVMPage() {
  const projects = useLiveQuery(() => db.projects.toArray(), [], [])
  const budgets = useLiveQuery(() => db.budgets.toArray(), [], [])

  const rows = useMemo(
    () =>
      projects.map((p) => {
        const pb = budgets.filter((b) => b.projectId === p.id)
        const bac = sumMoney(pb.map((b) => b.revisedBudget)) || p.originalBudget
        const ac = sumMoney(pb.map((b) => b.actualCost))
        const evm = calcEVM(bac, p.plannedProgress, p.actualProgress, ac)
        return { project: p, evm }
      }),
    [projects, budgets]
  )

  return (
    <div>
      <PageHeader
        title="Cost Control & Earned Value Management (EVM)"
        subtitle="PV = Planned Value | EV = Earned Value | AC = Actual Cost | CPI = EV/AC | SPI = EV/PV | EAC = BAC/CPI (demonstration forecast)"
      />
      <div className="erp-card overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-surface-elevated border-b border-default text-[10.5px] uppercase text-muted-ink">
            <tr>
              <th className="p-2.5">Project</th>
              <th className="p-2.5">BAC</th>
              <th className="p-2.5">PV</th>
              <th className="p-2.5">EV</th>
              <th className="p-2.5">AC</th>
              <th className="p-2.5">CV</th>
              <th className="p-2.5">SV</th>
              <th className="p-2.5">CPI</th>
              <th className="p-2.5">SPI</th>
              <th className="p-2.5">EAC</th>
              <th className="p-2.5">VAC</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {rows.map(({ project, evm }) => (
              <tr key={project.id} className="hover:bg-surface-elevated">
                <td className="p-2.5 font-semibold whitespace-nowrap">{project.name}</td>
                <td className="p-2.5 tabular-nums">{formatINRCompact(evm.bac)}</td>
                <td className="p-2.5 tabular-nums">{formatINRCompact(evm.pv)}</td>
                <td className="p-2.5 tabular-nums">{formatINRCompact(evm.ev)}</td>
                <td className="p-2.5 tabular-nums">{formatINRCompact(evm.ac)}</td>
                <td className={`p-2.5 tabular-nums font-medium ${evm.cv >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>{formatINRCompact(evm.cv)}</td>
                <td className={`p-2.5 tabular-nums font-medium ${evm.sv >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>{formatINRCompact(evm.sv)}</td>
                <td className={`p-2.5 tabular-nums font-bold ${evm.cpi === null ? '' : evm.cpi >= 1 ? 'text-emerald-600' : 'text-red-600'}`}>{evm.cpi ?? 'N/A'}</td>
                <td className={`p-2.5 tabular-nums font-bold ${evm.spi === null ? '' : evm.spi >= 1 ? 'text-emerald-600' : 'text-red-600'}`}>{evm.spi ?? 'N/A'}</td>
                <td className="p-2.5 tabular-nums">{evm.eac !== null ? formatINRCompact(evm.eac) : 'N/A'}</td>
                <td className={`p-2.5 tabular-nums font-medium ${evm.vac === null ? '' : evm.vac >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>{evm.vac !== null ? formatINRCompact(evm.vac) : 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
