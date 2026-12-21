import { format, isValid, parseISO } from 'date-fns'

/**
 * Exact rupee/paise helpers to avoid floating-point drift in financial arithmetic.
 */
export function toPaise(rupees: number): number {
  return Math.round((Number.isFinite(rupees) ? rupees : 0) * 100)
}

export function fromPaise(paise: number): number {
  return Math.round(paise) / 100
}

export function addMoney(a: number, b: number): number {
  return fromPaise(toPaise(a) + toPaise(b))
}

export function sumMoney(values: number[]): number {
  return fromPaise(values.reduce((acc, v) => acc + toPaise(v), 0))
}

export function mulMoney(amount: number, factor: number): number {
  return Math.round((toPaise(amount) * factor)) / 100
}

export function roundQty(value: number, precision = 3): number {
  const m = Math.pow(10, precision)
  return Math.round((Number.isFinite(value) ? value : 0) * m) / m
}

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
})

const inrNoDecimalFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
})

export function formatINR(value: number | undefined | null, showDecimals = false): string {
  const num = Number.isFinite(value as number) ? Number(value) : 0
  return showDecimals ? inrFormatter.format(num) : inrNoDecimalFormatter.format(num)
}

export function formatINRCompact(value: number | undefined | null): string {
  const num = Number.isFinite(value as number) ? Number(value) : 0
  const abs = Math.abs(num)
  const sign = num < 0 ? '-' : ''
  if (abs >= 1_00_00_000) return `${sign}₹${(abs / 1_00_00_000).toFixed(2)} Cr`
  if (abs >= 1_00_000) return `${sign}₹${(abs / 1_00_000).toFixed(2)} L`
  if (abs >= 1_000) return `${sign}₹${(abs / 1_000).toFixed(1)} K`
  return `${sign}₹${abs.toFixed(0)}`
}

export function formatNumber(value: number | undefined | null, maxDecimals = 2): string {
  const num = Number.isFinite(value as number) ? Number(value) : 0
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: maxDecimals }).format(num)
}

export function formatPercent(value: number | undefined | null, decimals = 1): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return 'N/A'
  return `${value.toFixed(decimals)}%`
}

export function formatDate(dateStr?: string | Date | null, fmt = 'dd MMM yyyy'): string {
  if (!dateStr) return '—'
  const d = typeof dateStr === 'string' ? parseISO(dateStr) : dateStr
  if (!isValid(d)) return String(dateStr)
  return format(d, fmt)
}

export function todayISO(): string {
  return format(new Date(), 'yyyy-MM-dd')
}

export function nowISO(): string {
  return new Date().toISOString()
}

export function daysOffsetISO(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return format(d, 'yyyy-MM-dd')
}

export function makeId(prefix = ''): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return prefix ? `${prefix}_${crypto.randomUUID()}` : crypto.randomUUID()
  }
  const rand = Math.random().toString(36).slice(2, 11)
  return prefix ? `${prefix}_${Date.now()}_${rand}` : `${Date.now()}_${rand}`
}

export function escapeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? '' : String(value)
  // Protect against spreadsheet formula injection
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`
  }
  return safe
}
