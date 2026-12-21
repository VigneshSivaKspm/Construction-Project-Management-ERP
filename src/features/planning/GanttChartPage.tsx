import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { differenceInDays, parseISO } from 'date-fns'
import { AlertCircle, Calendar, ZoomIn, ZoomOut } from 'lucide-react'
import { db } from '@/database/db'
import { useAppStore } from '@/stores/appStore'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { calculateCriticalPath } from '@/services/business/calculations'
import { formatDate } from '@/utils/format'

export function GanttChartPage() {
  const activeProjectId = useAppStore((s) => s.activeProjectId)
  const projects = useLiveQuery(() => db.projects.toArray(), [], [])
  const [selectedProjId, setSelectedProjId] = useState<string>(
    activeProjectId !== 'all' ? activeProjectId : 'prj-1'
  )
  const [showBaseline, setShowBaseline] = useState(true)
  const [showCritical, setShowCritical] = useState(true)
  const [pxPerDay, setPxPerDay] = useState(4.5)

  const projectId = activeProjectId !== 'all' ? activeProjectId : selectedProjId
  const activities = useLiveQuery(
    () => db.scheduleActivities.where('projectId').equals(projectId).toArray(),
    [projectId],
    []
  )

  const criticalSet = useMemo(() => calculateCriticalPath(activities), [activities])

  const bounds = useMemo(() => {
    if (activities.length === 0) return { min: new Date(), totalDays: 180 }
    const dates = activities.flatMap((a) => [
      parseISO(a.plannedStart),
      parseISO(a.plannedFinish),
      parseISO(a.baselineStart),
      parseISO(a.baselineFinish),
    ])
    const minTime = Math.min(...dates.map((d) => d.getTime())) - 7 * 86400000
    const maxTime = Math.max(...dates.map((d) => d.getTime())) + 14 * 86400000
    return {
      min: new Date(minTime),
      totalDays: Math.max(60, Math.ceil((maxTime - minTime) / 86400000)),
    }
  }, [activities])

  const todayOffset = differenceInDays(new Date(), bounds.min) * pxPerDay
  const chartWidth = bounds.totalDays * pxPerDay

  // Month tick marks
  const monthTicks = useMemo(() => {
    const ticks: Array<{ label: string; left: number }> = []
    const cursor = new Date(bounds.min.getFullYear(), bounds.min.getMonth(), 1)
    while (differenceInDays(cursor, bounds.min) < bounds.totalDays) {
      const left = differenceInDays(cursor, bounds.min) * pxPerDay
      if (left >= 0) {
        ticks.push({
          label: cursor.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }),
          left,
        })
      }
      cursor.setMonth(cursor.getMonth() + 1)
    }
    return ticks
  }, [bounds, pxPerDay])

  return (
    <div>
      <PageHeader
        title="Interactive Construction Gantt Chart"
        subtitle="Timeline visualization with baseline comparison, actual progress overlay, and deterministic Critical Path (FS/SS/FF/SF)"
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            {activeProjectId === 'all' && (
              <select
                value={selectedProjId}
                onChange={(e) => setSelectedProjId(e.target.value)}
                className="erp-input py-1 text-xs w-56"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.referenceNumber} — {p.name}
                  </option>
                ))}
              </select>
            )}
            <label className="inline-flex items-center gap-1.5 text-xs erp-btn-secondary py-1 cursor-pointer">
              <input type="checkbox" checked={showBaseline} onChange={(e) => setShowBaseline(e.target.checked)} />
              Baseline
            </label>
            <label className="inline-flex items-center gap-1.5 text-xs erp-btn-secondary py-1 cursor-pointer">
              <input type="checkbox" checked={showCritical} onChange={(e) => setShowCritical(e.target.checked)} />
              Critical Path
            </label>
            <button type="button" onClick={() => setPxPerDay((z) => Math.max(2, z - 1))} className="erp-btn-secondary p-1.5" title="Zoom out">
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button type="button" onClick={() => setPxPerDay((z) => Math.min(12, z + 1))} className="erp-btn-secondary p-1.5" title="Zoom in">
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>
        }
      />

      {/* Legend */}
      <div className="flex items-center gap-4 text-[11px] text-muted-ink mb-2.5 flex-wrap">
        <span className="inline-flex items-center gap-1.5"><span className="w-3 h-2.5 rounded-sm bg-[#304B63]" /> Planned Bar</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-3 h-2.5 rounded-sm bg-[#F59E0B]" /> Actual Progress</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-3 h-1.5 rounded-sm bg-slate-400" /> Approved Baseline</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-3 h-2.5 rounded-sm bg-red-600" /> Critical Path</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-0.5 h-3.5 bg-red-500" /> Today</span>
      </div>

      <div className="erp-card overflow-hidden">
        <div className="flex overflow-x-auto">
          {/* Left WBS / Activity Column */}
          <div className="w-72 shrink-0 border-r border-default bg-surface z-10 sticky left-0">
            <div className="h-10 border-b border-default bg-surface-elevated px-3 flex items-center text-[11px] font-bold uppercase text-muted-ink">
              Activity / WBS
            </div>
            {activities.map((a) => {
              const isCrit = criticalSet.has(a.id)
              return (
                <div key={a.id} className="h-12 border-b border-default px-3 flex flex-col justify-center">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-mono-tech text-[10px] text-muted-ink shrink-0">{a.wbsCode}</span>
                    <span className="text-xs font-medium text-primary-ink truncate">{a.name}</span>
                    {isCrit && showCritical && <span title="Critical Path" className="inline-flex shrink-0"><AlertCircle className="h-3 w-3 text-red-500" /></span>}
                  </div>
                  <div className="text-[10px] text-muted-ink flex items-center justify-between">
                    <span>{formatDate(a.plannedStart, 'dd MMM')} – {formatDate(a.plannedFinish, 'dd MMM')}</span>
                    <span className="tabular-nums font-semibold">{a.actualProgress}%</span>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Right Timeline Canvas */}
          <div className="flex-1 overflow-x-auto relative" style={{ minWidth: chartWidth }}>
            {/* Header Months */}
            <div className="h-10 border-b border-default bg-surface-elevated relative">
              {monthTicks.map((t, i) => (
                <div
                  key={i}
                  className="absolute top-0 bottom-0 border-l border-default px-1.5 flex items-center text-[10.5px] font-semibold text-muted-ink whitespace-nowrap"
                  style={{ left: t.left }}
                >
                  {t.label}
                </div>
              ))}
            </div>

            {/* Today Vertical Marker */}
            {todayOffset >= 0 && todayOffset <= chartWidth && (
              <div
                className="absolute top-10 bottom-0 w-px bg-red-500/80 z-20 pointer-events-none"
                style={{ left: todayOffset }}
              />
            )}

            {/* Activity Bars */}
            {activities.map((a) => {
              const startX = differenceInDays(parseISO(a.plannedStart), bounds.min) * pxPerDay
              const width = Math.max(12, differenceInDays(parseISO(a.plannedFinish), parseISO(a.plannedStart)) * pxPerDay)
              const baseX = differenceInDays(parseISO(a.baselineStart), bounds.min) * pxPerDay
              const baseW = Math.max(12, differenceInDays(parseISO(a.baselineFinish), parseISO(a.baselineStart)) * pxPerDay)
              const isCrit = showCritical && criticalSet.has(a.id)
              return (
                <div key={a.id} className="h-12 border-b border-default relative flex items-center">
                  {/* Month grid lines */}
                  {monthTicks.map((t, i) => (
                    <div key={i} className="absolute top-0 bottom-0 border-l border-[var(--border)]/40" style={{ left: t.left }} />
                  ))}
                  {/* Baseline Bar */}
                  {showBaseline && (
                    <div
                      className="absolute bottom-1.5 h-1.5 rounded-full bg-slate-400/60"
                      style={{ left: baseX, width: baseW }}
                      title={`Baseline: ${formatDate(a.baselineStart)} to ${formatDate(a.baselineFinish)}`}
                    />
                  )}
                  {/* Planned + Actual Overlay Bar */}
                  <div
                    className={`absolute top-2 h-5 rounded overflow-hidden shadow-xs border ${
                      isCrit ? 'bg-red-600/85 border-red-700' : 'bg-[#304B63] border-[#172B42]'
                    }`}
                    style={{ left: startX, width }}
                    title={`${a.name} (${a.actualProgress}% complete • ${a.durationDays}d)`}
                  >
                    <div
                      className="h-full bg-[#F59E0B] transition-all"
                      style={{ width: `${Math.min(100, Math.max(0, a.actualProgress))}%` }}
                    />
                    <span className="absolute inset-0 flex items-center px-1.5 text-[10px] font-semibold text-white truncate drop-shadow">
                      {a.durationDays}d • {a.actualProgress}%
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Activity Summary Table */}
      <div className="erp-card p-3.5 mt-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase mb-2">
          <Calendar className="h-3.5 w-3.5 text-[#F59E0B]" /> Schedule Details ({activities.length} activities)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="border-b border-default text-[10.5px] uppercase text-muted-ink">
              <tr><th className="py-1.5">Ref</th><th>Activity</th><th>Start</th><th>Finish</th><th>Dur</th><th>Progress</th><th>Critical</th><th>Status</th></tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {activities.map((a) => (
                <tr key={a.id}>
                  <td className="py-1.5 font-mono-tech text-[11px]">{a.referenceNumber}</td>
                  <td className="font-medium">{a.name}</td>
                  <td>{formatDate(a.plannedStart)}</td>
                  <td>{formatDate(a.plannedFinish)}</td>
                  <td className="tabular-nums">{a.durationDays}d</td>
                  <td className="tabular-nums font-semibold">{a.actualProgress}%</td>
                  <td>{criticalSet.has(a.id) ? <StatusBadge status="Critical" /> : <span className="text-muted-ink">—</span>}</td>
                  <td><StatusBadge status={a.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
