import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Database, Download, RotateCcw, Save, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { db } from '@/database/db'
import { resetAndReseedDatabase } from '@/database/seed/seedData'
import { exportDatabaseBackup, restoreDatabaseBackup } from '@/services/business/erpService'
import { PageHeader } from '@/components/common/PageHeader'
import { useAppStore } from '@/stores/appStore'
import { ROLES } from '@/config/permissions'
import { nowISO } from '@/utils/format'
import { BRANDING } from '@/config/branding'

export function SettingsPage({ section = 'business' }: { section?: string }) {
  const { theme, setTheme, tableDensity, setTableDensity, activeRoleId, setActiveRoleId } = useAppStore()
  const profile = useLiveQuery(() => db.businessProfile.get('default'), [])
  const branches = useLiveQuery(() => db.branches.toArray(), [], [])

  const [form, setForm] = useState({
    name: '',
    address: '',
    city: '',
    phone: '',
    email: '',
    gstin: '',
    authorizedSignatory: '',
    defaultTaxRate: 18,
    defaultRetentionPct: 5,
    quotationTerms: '',
    poTerms: '',
  })

  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name,
        address: profile.address,
        city: profile.city,
        phone: profile.phone,
        email: profile.email,
        gstin: profile.gstin,
        authorizedSignatory: profile.authorizedSignatory,
        defaultTaxRate: profile.defaultTaxRate,
        defaultRetentionPct: profile.defaultRetentionPct,
        quotationTerms: profile.quotationTerms,
        poTerms: profile.poTerms,
      })
    }
  }, [profile])

  const saveProfile = async () => {
    if (!profile) return
    await db.businessProfile.put({ ...profile, ...form, updatedAt: nowISO() })
    toast.success('Business profile & financial defaults saved.')
  }

  const handleBackup = async () => {
    const json = await exportDatabaseBackup()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `leo-construction-erp-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast.success('Database backup exported as JSON.')
  }

  const handleRestore = async (file: File) => {
    const text = await file.text()
    const res = await restoreDatabaseBackup(text)
    if (res.ok) toast.success(res.message)
    else toast.error(res.message)
  }

  const handleReset = async () => {
    if (!window.confirm('Reset ALL data in IndexedDB and reload fresh Tamil Nadu construction demo records?')) return
    await resetAndReseedDatabase()
    toast.success('Database reset and re-seeded with fresh demo data.')
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="System Settings & Configuration"
        subtitle={`Active section: ${section.toUpperCase()} — Frontend-only local IndexedDB configuration (${BRANDING.dbName})`}
      />

      {/* Business Profile */}
      <div className="erp-card p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wide">Business Profile & Default Terms</h3>
          <button type="button" onClick={saveProfile} className="erp-btn-primary py-1.5 text-xs">
            <Save className="h-3.5 w-3.5" /> Save Settings
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-muted-ink mb-1">Business Name</label>
            <input className="erp-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-muted-ink mb-1">City</label>
            <input className="erp-input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-muted-ink mb-1">GSTIN Reference</label>
            <input className="erp-input font-mono-tech" value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value })} />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-muted-ink mb-1">Phone</label>
            <input className="erp-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-muted-ink mb-1">Default Tax Rate (%)</label>
            <input type="number" className="erp-input" value={form.defaultTaxRate} onChange={(e) => setForm({ ...form, defaultTaxRate: Number(e.target.value) })} />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-muted-ink mb-1">Default Retention (%)</label>
            <input type="number" className="erp-input" value={form.defaultRetentionPct} onChange={(e) => setForm({ ...form, defaultRetentionPct: Number(e.target.value) })} />
          </div>
        </div>
      </div>

      {/* Appearance & Preferences */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="erp-card p-4 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wide">Appearance & Table Density</h3>
          <div className="flex items-center justify-between text-xs">
            <span>Theme Mode</span>
            <div className="flex gap-1.5">
              {(['light', 'dark', 'system'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTheme(t)}
                  className={`px-3 py-1 rounded border capitalize cursor-pointer ${
                    theme === t ? 'bg-[#172B42] text-white border-[#172B42] dark:bg-[#F59E0B] dark:text-[#101720]' : 'bg-surface border-default'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span>Table Row Density</span>
            <div className="flex gap-1.5">
              {(['compact', 'comfortable'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setTableDensity(d)}
                  className={`px-3 py-1 rounded border capitalize cursor-pointer ${
                    tableDensity === d ? 'bg-[#172B42] text-white border-[#172B42] dark:bg-[#F59E0B] dark:text-[#101720]' : 'bg-surface border-default'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Backup, Restore & Reset */}
        <div className="erp-card p-4 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wide flex items-center gap-1.5">
            <Database className="h-4 w-4 text-[#F59E0B]" /> Backup, Restore & Demo Reset
          </h3>
          <p className="text-[11.5px] text-muted-ink">
            All business data is stored locally in your browser via IndexedDB. Export a JSON backup anytime.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={handleBackup} className="erp-btn-primary text-xs">
              <Download className="h-3.5 w-3.5" /> Export JSON Backup
            </button>
            <label className="erp-btn-secondary text-xs cursor-pointer">
              <Upload className="h-3.5 w-3.5" /> Restore Backup
              <input
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) handleRestore(file)
                }}
              />
            </label>
            <button type="button" onClick={handleReset} className="erp-btn-secondary text-xs text-red-600 border-red-300 hover:bg-red-50 dark:hover:bg-red-950/30">
              <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
            </button>
          </div>
        </div>
      </div>

      {/* Branches & Simulated Roles */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="erp-card p-4">
          <h3 className="text-xs font-bold uppercase tracking-wide mb-2">Branches ({branches.length})</h3>
          <div className="divide-y divide-[var(--border)] text-xs">
            {branches.map((b) => (
              <div key={b.id} className="py-2 flex items-center justify-between">
                <div>
                  <div className="font-semibold">{b.name} <span className="font-mono-tech text-[10.5px] text-muted-ink">({b.code})</span></div>
                  <div className="text-[11px] text-muted-ink">{b.city} • Manager: {b.manager}</div>
                </div>
                <span className="text-[11px] font-medium text-emerald-600">{b.status}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="erp-card p-4">
          <h3 className="text-xs font-bold uppercase tracking-wide mb-2">Simulated Demo Roles ({ROLES.length})</h3>
          <p className="text-[11px] text-muted-ink mb-2">Frontend-only permissions demonstration (not production security).</p>
          <div className="max-h-56 overflow-y-auto divide-y divide-[var(--border)] text-xs">
            {ROLES.map((r) => (
              <div key={r.id} className="py-1.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-semibold truncate">{r.name}</div>
                  <div className="text-[10.5px] text-muted-ink truncate">{r.description}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveRoleId(r.id)
                    toast.success(`Switched to demo role: ${r.name}`)
                  }}
                  className={`px-2 py-0.5 rounded text-[10.5px] border shrink-0 cursor-pointer ${
                    activeRoleId === r.id
                      ? 'bg-[#172B42] text-white border-[#172B42] dark:bg-[#F59E0B] dark:text-[#101720]'
                      : 'border-default hover:bg-surface-elevated'
                  }`}
                >
                  {activeRoleId === r.id ? 'Active' : 'Switch'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
