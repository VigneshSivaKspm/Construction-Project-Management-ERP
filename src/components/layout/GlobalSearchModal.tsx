import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Building2, FileText, HardHat, Search, ShoppingCart, Users, Wrench, X } from 'lucide-react'
import { db } from '@/database/db'
import { useAppStore } from '@/stores/appStore'

export function GlobalSearchModal() {
  const open = useAppStore((s) => s.searchModalOpen)
  const setOpen = useAppStore((s) => s.setSearchModalOpen)
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen(!useAppStore.getState().searchModalOpen)
      }
      if (e.key === 'Escape' && open) {
        setOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, setOpen])

  const projects = useLiveQuery(() => (open ? db.projects.toArray() : []), [open], [])
  const clients = useLiveQuery(() => (open ? db.clients.toArray() : []), [open], [])
  const materials = useLiveQuery(() => (open ? db.materials.toArray() : []), [open], [])
  const pos = useLiveQuery(() => (open ? db.purchaseOrders.toArray() : []), [open], [])
  const suppliers = useLiveQuery(() => (open ? db.suppliers.toArray() : []), [open], [])
  const contractors = useLiveQuery(() => (open ? db.contractors.toArray() : []), [open], [])
  const equipment = useLiveQuery(() => (open ? db.equipment.toArray() : []), [open], [])
  const invoices = useLiveQuery(() => (open ? db.invoices.toArray() : []), [open], [])

  const q = query.trim().toLowerCase()

  const results = useMemo(() => {
    if (!q) {
      return [
        ...projects.slice(0, 4).map((p) => ({ group: 'Projects', label: `${p.referenceNumber} — ${p.name}`, sub: p.city, path: `/projects/${p.id}`, icon: 'project' })),
        ...clients.slice(0, 3).map((c) => ({ group: 'Clients', label: c.companyName || c.fullName, sub: c.city, path: `/clients/${c.id}`, icon: 'client' })),
      ]
    }
    const items: Array<{ group: string; label: string; sub: string; path: string; icon: string }> = []
    projects.filter((p) => p.name.toLowerCase().includes(q) || p.referenceNumber.toLowerCase().includes(q) || p.city.toLowerCase().includes(q))
      .slice(0, 5).forEach((p) => items.push({ group: 'Projects', label: `${p.referenceNumber} — ${p.name}`, sub: `${p.city} • ${p.status}`, path: `/projects/${p.id}`, icon: 'project' }))
    clients.filter((c) => c.fullName.toLowerCase().includes(q) || c.companyName.toLowerCase().includes(q) || c.referenceNumber.toLowerCase().includes(q))
      .slice(0, 4).forEach((c) => items.push({ group: 'Clients', label: `${c.referenceNumber} — ${c.companyName || c.fullName}`, sub: c.city, path: `/clients/${c.id}`, icon: 'client' }))
    materials.filter((m) => m.name.toLowerCase().includes(q) || m.referenceNumber.toLowerCase().includes(q) || m.category.toLowerCase().includes(q))
      .slice(0, 4).forEach((m) => items.push({ group: 'Materials', label: `${m.referenceNumber} — ${m.name}`, sub: `${m.category} (${m.baseUnit})`, path: '/materials', icon: 'material' }))
    pos.filter((po) => po.referenceNumber.toLowerCase().includes(q))
      .slice(0, 4).forEach((po) => items.push({ group: 'Purchase Orders', label: po.referenceNumber, sub: po.status, path: '/procurement/purchase-orders', icon: 'po' }))
    suppliers.filter((s) => s.name.toLowerCase().includes(q) || s.city.toLowerCase().includes(q))
      .slice(0, 4).forEach((s) => items.push({ group: 'Suppliers', label: `${s.referenceNumber} — ${s.name}`, sub: s.city, path: '/procurement/suppliers', icon: 'supplier' }))
    contractors.filter((c) => c.name.toLowerCase().includes(q) || c.tradeCategory.toLowerCase().includes(q))
      .slice(0, 3).forEach((c) => items.push({ group: 'Contractors', label: `${c.referenceNumber} — ${c.name}`, sub: c.tradeCategory, path: '/contractors', icon: 'contractor' }))
    equipment.filter((e) => e.name.toLowerCase().includes(q) || e.category.toLowerCase().includes(q))
      .slice(0, 3).forEach((e) => items.push({ group: 'Equipment', label: `${e.referenceNumber} — ${e.name}`, sub: e.status, path: '/equipment', icon: 'equipment' }))
    invoices.filter((i) => i.referenceNumber.toLowerCase().includes(q))
      .slice(0, 4).forEach((i) => items.push({ group: 'Invoices', label: i.referenceNumber, sub: i.status, path: '/finance/invoices', icon: 'invoice' }))
    return items
  }, [q, projects, clients, materials, pos, suppliers, contractors, equipment, invoices])

  if (!open) return null

  const renderIcon = (type: string) => {
    switch (type) {
      case 'project': return <Building2 className="h-4 w-4 text-[#F59E0B]" />
      case 'client': return <Users className="h-4 w-4 text-blue-500" />
      case 'po': return <ShoppingCart className="h-4 w-4 text-emerald-500" />
      case 'equipment': return <Wrench className="h-4 w-4 text-amber-600" />
      case 'contractor': return <HardHat className="h-4 w-4 text-orange-500" />
      default: return <FileText className="h-4 w-4 text-muted-ink" />
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 pt-20 p-3 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false)
      }}
    >
      <div className="erp-card w-full max-w-xl shadow-2xl overflow-hidden">
        <div className="flex items-center gap-2.5 border-b border-default px-3.5 py-2.5">
          <Search className="h-4 w-4 text-muted-ink shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, clients, materials, POs, contractors, invoices..."
            className="w-full bg-transparent text-sm text-primary-ink outline-none placeholder:text-muted-ink"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded p-1 hover:bg-surface-elevated text-muted-ink cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-96 overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-10 text-center text-xs text-muted-ink">No matching records for “{query}”.</div>
          ) : (
            results.map((r, i) => (
              <button
                key={`${r.path}-${i}`}
                type="button"
                onClick={() => {
                  navigate(r.path)
                  setOpen(false)
                  setQuery('')
                }}
                className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-md text-left hover:bg-surface-elevated cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {renderIcon(r.icon)}
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-primary-ink truncate">{r.label}</div>
                    <div className="text-[11px] text-muted-ink truncate">{r.sub}</div>
                  </div>
                </div>
                <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-surface-elevated border border-default text-muted-ink shrink-0">
                  {r.group}
                </span>
              </button>
            ))
          )}
        </div>
        <div className="flex items-center justify-between border-t border-default px-3.5 py-1.5 text-[11px] text-muted-ink bg-surface-elevated">
          <span>Navigate directly to any ERP record</span>
          <span>ESC to close • Ctrl+K to toggle</span>
        </div>
      </div>
    </div>
  )
}
