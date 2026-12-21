import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/utils/cn'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
  footer?: ReactNode
}

const SIZE_MAP = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-3xl',
  xl: 'max-w-5xl',
}

export function Modal({ open, onClose, title, subtitle, children, size = 'md', footer }: ModalProps) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className={cn(
          'erp-card w-full shadow-2xl flex flex-col max-h-[90vh] overflow-hidden',
          SIZE_MAP[size]
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-default px-4 py-3 bg-surface-elevated">
          <div>
            <h2 className="text-[15px] font-bold text-primary-ink">{title}</h2>
            {subtitle && <p className="text-xs text-muted-ink mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded p-1 text-muted-ink hover:bg-slate-200/70 dark:hover:bg-slate-700/70 hover:text-primary-ink cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto px-4 py-3.5 flex-1">{children}</div>
        {footer && (
          <div className="flex items-center justify-end gap-2 border-t border-default px-4 py-2.5 bg-surface-elevated">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
