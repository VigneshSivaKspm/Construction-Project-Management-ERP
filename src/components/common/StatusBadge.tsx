import { cn } from '@/utils/cn'

const GREEN = new Set([
  'active', 'approved', 'completed', 'paid', 'posted', 'passed', 'pass',
  'handed over', 'closed', 'matched', 'confirmed', 'accepted', 'awarded',
  'verified', 'certified', 'ahead', 'on schedule', 'fully received',
  'settled', 'resolved', 'selected', 'as-built', 'issued for construction',
])

const AMBER = new Set([
  'in progress', 'pending', 'pending approval', 'pending inspection',
  'pending verification', 'partially paid', 'partially received',
  'partially approved', 'partially accepted', 'partially recovered',
  'partially ordered', 'submitted', 'under review', 'under discussion',
  'under investigation', 'at risk', 'due', 'scheduled', 'mobilization',
  'preparing', 'preparing bid', 'open', 'in transit', 'issued', 'draft',
  'evaluating', 'evaluated', 'client approval pending', 'correction in progress',
  'acknowledged', 'awaiting response', 'exception pending', 'conditional',
  'under comparison', 'assigned', 'high', 'upcoming', 'requested',
])

const RED = new Set([
  'delayed', 'overdue', 'failed', 'fail', 'rejected', 'cancelled',
  'breakdown', 'critical', 'reopened', 'blocked', 'expired',
  'disputed', 'not awarded', 'withdrawn', 'returned for correction',
  'under maintenance', 'terminated',
])

export function StatusBadge({ status, className }: { status?: string | null; className?: string }) {
  const label = status ?? '—'
  const key = label.toLowerCase()
  let tone = 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
  if (GREEN.has(key)) {
    tone = 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60'
  } else if (AMBER.has(key)) {
    tone = 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60'
  } else if (RED.has(key)) {
    tone = 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800/60'
  }

  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded border px-2 py-0.5 text-[11px] font-medium leading-tight',
        tone,
        className
      )}
    >
      {label}
    </span>
  )
}
