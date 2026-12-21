import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { cn } from '@/utils/cn'

interface KpiCardProps {
  label: string
  value: string | number
  sublabel?: string
  icon?: ReactNode
  to?: string
  tone?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'accent'
  compact?: boolean
  onClick?: () => void
}

const TONE_ACCENT: Record<string, string> = {
  default: 'border-l-[#172B42] dark:border-l-[#91B3D0]',
  success: 'border-l-emerald-600',
  warning: 'border-l-amber-500',
  danger: 'border-l-red-600',
  info: 'border-l-blue-600',
  accent: 'border-l-[#F59E0B]',
}

export function KpiCard({
  label,
  value,
  sublabel,
  icon,
  to,
  tone = 'default',
  compact = false,
  onClick,
}: KpiCardProps) {
  const navigate = useNavigate()
  const interactive = Boolean(to || onClick)
  return (
    <div
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={() => {
        if (onClick) onClick()
        else if (to) navigate(to)
      }}
      onKeyDown={(e) => {
        if (interactive && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault()
          if (onClick) onClick()
          else if (to) navigate(to)
        }
      }}
      className={cn(
        'erp-card border-l-[3px] flex flex-col justify-between transition-all',
        TONE_ACCENT[tone],
        compact ? 'px-3 py-2.5' : 'px-3.5 py-3',
        interactive && 'cursor-pointer hover:border-[#F59E0B]/70 hover:shadow-sm'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-[11px] font-medium uppercase tracking-wide text-muted-ink">
          {label}
        </span>
        {icon && <span className="text-muted-ink shrink-0">{icon}</span>}
      </div>
      <div className={cn('font-bold tabular-nums text-primary-ink', compact ? 'text-lg mt-1' : 'text-[21px] mt-1.5')}>
        {value}
      </div>
      {sublabel && (
        <div className="text-[11px] text-muted-ink mt-1 truncate">{sublabel}</div>
      )}
    </div>
  )
}
