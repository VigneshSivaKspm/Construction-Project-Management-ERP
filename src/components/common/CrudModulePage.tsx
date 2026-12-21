import { useMemo, useState, type ReactNode } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import type { Table } from 'dexie'
import type { ColumnDef } from '@tanstack/react-table'
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { DataTable } from '@/components/tables/DataTable'
import { PageHeader } from '@/components/common/PageHeader'
import { Modal } from '@/components/common/Modal'
import { KpiCard } from '@/components/common/KpiCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { logActivity, nextRef } from '@/services/business/erpService'
import { useAppStore } from '@/stores/appStore'
import { canPerformAction } from '@/config/permissions'
import { db } from '@/database/db'
import { formatDate, formatINR, makeId, nowISO } from '@/utils/format'
import type { ExportColumn } from '@/services/export/exportService'

export interface FormFieldDef {
  name: string
  label: string
  type: 'text' | 'number' | 'date' | 'select' | 'textarea' | 'checkbox' | 'project' | 'client' | 'supplier' | 'contractor' | 'material'
  required?: boolean
  options?: readonly string[] | { label: string; value: string }[]
  placeholder?: string
  defaultValue?: any
}

export interface CrudColumnDef<T> {
  key: keyof T & string
  header: string
  type?: 'text' | 'currency' | 'date' | 'status' | 'mono' | 'number' | 'project' | 'client' | 'supplier' | 'contractor'
  render?: (row: T) => ReactNode
}

interface CrudModulePageProps<T extends { id: string; referenceNumber?: string; projectId?: string; status?: string }> {
  title: string
  subtitle?: string
  table: Table<T, string>
  entityType: string
  refPrefix?: string
  columns: CrudColumnDef<T>[]
  formFields: FormFieldDef[]
  filterFn?: (row: T) => boolean
  defaultValues?: Partial<T>
  kpiCards?: (rows: T[]) => Array<{ label: string; value: string | number; tone?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'accent'; sublabel?: string }>
  extraRowActions?: (row: T) => ReactNode
  headerExtra?: ReactNode
  onBeforeSave?: (values: any, isEdit: boolean) => string | null
  disableDelete?: boolean
}

export function CrudModulePage<T extends { id: string; referenceNumber?: string; projectId?: string; status?: string }>({
  title,
  subtitle,
  table,
  entityType,
  refPrefix,
  columns,
  formFields,
  filterFn,
  defaultValues,
  kpiCards,
  extraRowActions,
  headerExtra,
  onBeforeSave,
  disableDelete = false,
}: CrudModulePageProps<T>) {
  const activeProjectId = useAppStore((s) => s.activeProjectId)
  const activeRoleId = useAppStore((s) => s.activeRoleId)
  const canCreate = canPerformAction(activeRoleId, 'create')
  const canEdit = canPerformAction(activeRoleId, 'edit')
  const canDelete = canPerformAction(activeRoleId, 'delete') && !disableDelete

  const rawRows = useLiveQuery(() => table.toArray(), [table], [])
  const projects = useLiveQuery(() => db.projects.toArray(), [], [])
  const clients = useLiveQuery(() => db.clients.toArray(), [], [])
  const suppliers = useLiveQuery(() => db.suppliers.toArray(), [], [])
  const contractors = useLiveQuery(() => db.contractors.toArray(), [], [])
  const materials = useLiveQuery(() => db.materials.toArray(), [], [])

  const projectMap = useMemo(() => new Map(projects.map((p) => [p.id, p.name])), [projects])
  const clientMap = useMemo(() => new Map(clients.map((c) => [c.id, c.companyName || c.fullName])), [clients])
  const supplierMap = useMemo(() => new Map(suppliers.map((s) => [s.id, s.name])), [suppliers])
  const contractorMap = useMemo(() => new Map(contractors.map((c) => [c.id, c.name])), [contractors])

  const rows = useMemo(() => {
    let list = rawRows
    if (activeProjectId !== 'all') {
      list = list.filter((r) => !r.projectId || r.projectId === activeProjectId)
    }
    if (filterFn) {
      list = list.filter(filterFn)
    }
    return list
  }, [rawRows, activeProjectId, filterFn])

  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view' | null>(null)
  const [selected, setSelected] = useState<T | null>(null)
  const [formState, setFormState] = useState<Record<string, any>>({})

  const openCreate = () => {
    const initial: Record<string, any> = { ...(defaultValues ?? {}) }
    formFields.forEach((f) => {
      if (initial[f.name] === undefined) {
        if (f.defaultValue !== undefined) initial[f.name] = f.defaultValue
        else if (f.type === 'number') initial[f.name] = 0
        else if (f.type === 'checkbox') initial[f.name] = false
        else if (f.type === 'project' && activeProjectId !== 'all') initial[f.name] = activeProjectId
        else initial[f.name] = ''
      }
    })
    setSelected(null)
    setFormState(initial)
    setModalMode('create')
  }

  const openEdit = (row: T) => {
    setSelected(row)
    setFormState({ ...row })
    setModalMode('edit')
  }

  const openView = (row: T) => {
    setSelected(row)
    setModalMode('view')
  }

  const handleSave = async () => {
    for (const f of formFields) {
      if (f.required && (formState[f.name] === '' || formState[f.name] === null || formState[f.name] === undefined)) {
        toast.error(`Please enter ${f.label}.`)
        return
      }
    }
    if (onBeforeSave) {
      const err = onBeforeSave(formState, modalMode === 'edit')
      if (err) {
        toast.error(err)
        return
      }
    }

    const ts = nowISO()
    if (modalMode === 'create') {
      const ref = refPrefix ? await nextRef(refPrefix) : undefined
      const id = makeId(entityType.toLowerCase())
      const record: any = {
        ...formState,
        id,
        ...(ref ? { referenceNumber: ref } : {}),
        createdAt: ts,
        updatedAt: ts,
      }
      await table.add(record)
      await logActivity({
        action: `${entityType.toUpperCase()}_CREATED`,
        entityType,
        entityId: id,
        entityRef: ref ?? id,
        projectId: record.projectId,
        description: `Created ${entityType} ${ref ?? ''}`,
      })
      toast.success(`${entityType} created successfully.`)
    } else if (modalMode === 'edit' && selected) {
      await table.update(selected.id, { ...formState, updatedAt: ts } as any)
      await logActivity({
        action: `${entityType.toUpperCase()}_UPDATED`,
        entityType,
        entityId: selected.id,
        entityRef: selected.referenceNumber ?? selected.id,
        projectId: formState.projectId ?? selected.projectId,
        description: `Updated ${entityType} ${selected.referenceNumber ?? ''}`,
      })
      toast.success(`${entityType} updated successfully.`)
    }
    setModalMode(null)
  }

  const handleDelete = async (row: T) => {
    if (!window.confirm(`Delete ${entityType} ${row.referenceNumber ?? row.id}?`)) return
    await table.delete(row.id)
    await logActivity({
      action: `${entityType.toUpperCase()}_DELETED`,
      entityType,
      entityId: row.id,
      entityRef: row.referenceNumber ?? row.id,
      projectId: row.projectId,
      description: `Deleted ${entityType} ${row.referenceNumber ?? ''}`,
    })
    toast.success(`${entityType} deleted.`)
  }

  const tableColumns = useMemo<ColumnDef<T>[]>(() => {
    const cols: ColumnDef<T>[] = columns.map((c) => ({
      accessorKey: c.key,
      header: c.header,
      cell: ({ row }) => {
        const orig = row.original
        if (c.render) return c.render(orig)
        const val = (orig as any)[c.key]
        if (c.type === 'currency') return <span className="tabular-nums font-medium">{formatINR(Number(val) || 0)}</span>
        if (c.type === 'date') return <span className="whitespace-nowrap">{formatDate(val)}</span>
        if (c.type === 'status') return <StatusBadge status={val} />
        if (c.type === 'mono') return <span className="font-mono-tech text-[11.5px] font-medium text-[#172B42] dark:text-[#91B3D0]">{val ?? '—'}</span>
        if (c.type === 'number') return <span className="tabular-nums">{val ?? 0}</span>
        if (c.type === 'project') return <span className="truncate max-w-[180px] inline-block">{projectMap.get(val) ?? val ?? '—'}</span>
        if (c.type === 'client') return <span className="truncate max-w-[180px] inline-block">{clientMap.get(val) ?? val ?? '—'}</span>
        if (c.type === 'supplier') return <span className="truncate max-w-[180px] inline-block">{supplierMap.get(val) ?? val ?? '—'}</span>
        if (c.type === 'contractor') return <span className="truncate max-w-[180px] inline-block">{contractorMap.get(val) ?? val ?? '—'}</span>
        return <span>{val ?? '—'}</span>
      },
    }))

    cols.push({
      id: 'actions',
      header: 'Actions',
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          {extraRowActions && extraRowActions(row.original)}
          <button
            type="button"
            onClick={() => openView(row.original)}
            title="View"
            className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-slate-700 text-muted-ink hover:text-primary-ink cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
          {canEdit && (
            <button
              type="button"
              onClick={() => openEdit(row.original)}
              title="Edit"
              className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-slate-700 text-muted-ink hover:text-primary-ink cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              onClick={() => handleDelete(row.original)}
              title="Delete"
              className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-950 text-muted-ink hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      ),
    })

    return cols
  }, [columns, projectMap, clientMap, supplierMap, contractorMap, canEdit, canDelete, extraRowActions])

  const exportCols = useMemo<ExportColumn<T>[]>(
    () => columns.map((c) => ({ header: c.header, accessor: c.key })),
    [columns]
  )

  const kpis = kpiCards ? kpiCards(rows) : []

  return (
    <div>
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={
          <>
            {headerExtra}
            {canCreate && (
              <button type="button" onClick={openCreate} className="erp-btn-primary">
                <Plus className="h-4 w-4" /> New {entityType}
              </button>
            )}
          </>
        }
      />

      {kpis.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          {kpis.map((k, idx) => (
            <KpiCard key={idx} compact label={k.label} value={k.value} tone={k.tone} sublabel={k.sublabel} />
          ))}
        </div>
      )}

      <DataTable
        title={title}
        data={rows}
        columns={tableColumns}
        exportColumns={exportCols}
        onRowClick={openView}
      />

      {/* Create / Edit Modal */}
      <Modal
        open={modalMode === 'create' || modalMode === 'edit'}
        onClose={() => setModalMode(null)}
        title={modalMode === 'create' ? `New ${entityType}` : `Edit ${entityType}`}
        subtitle={selected?.referenceNumber}
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setModalMode(null)} className="erp-btn-secondary">
              Cancel
            </button>
            <button type="button" onClick={handleSave} className="erp-btn-primary">
              {modalMode === 'create' ? `Create ${entityType}` : 'Save Changes'}
            </button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {formFields.map((f) => (
            <div key={f.name} className={f.type === 'textarea' ? 'sm:col-span-2' : ''}>
              <label className="block text-[11.5px] font-medium text-muted-ink mb-1">
                {f.label} {f.required && <span className="text-red-500">*</span>}
              </label>
              {f.type === 'textarea' ? (
                <textarea
                  rows={3}
                  value={formState[f.name] ?? ''}
                  onChange={(e) => setFormState((s) => ({ ...s, [f.name]: e.target.value }))}
                  placeholder={f.placeholder}
                  className="erp-input"
                />
              ) : f.type === 'select' ? (
                <select
                  value={formState[f.name] ?? ''}
                  onChange={(e) => setFormState((s) => ({ ...s, [f.name]: e.target.value }))}
                  className="erp-input"
                >
                  <option value="">Select {f.label}</option>
                  {(f.options ?? []).map((opt) => {
                    const label = typeof opt === 'string' ? opt : opt.label
                    const value = typeof opt === 'string' ? opt : opt.value
                    return (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    )
                  })}
                </select>
              ) : f.type === 'project' ? (
                <select
                  value={formState[f.name] ?? ''}
                  onChange={(e) => setFormState((s) => ({ ...s, [f.name]: e.target.value }))}
                  className="erp-input"
                >
                  <option value="">Select Project</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.referenceNumber} — {p.name}
                    </option>
                  ))}
                </select>
              ) : f.type === 'client' ? (
                <select
                  value={formState[f.name] ?? ''}
                  onChange={(e) => setFormState((s) => ({ ...s, [f.name]: e.target.value }))}
                  className="erp-input"
                >
                  <option value="">Select Client</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.companyName || c.fullName}
                    </option>
                  ))}
                </select>
              ) : f.type === 'supplier' ? (
                <select
                  value={formState[f.name] ?? ''}
                  onChange={(e) => setFormState((s) => ({ ...s, [f.name]: e.target.value }))}
                  className="erp-input"
                >
                  <option value="">Select Supplier</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              ) : f.type === 'contractor' ? (
                <select
                  value={formState[f.name] ?? ''}
                  onChange={(e) => setFormState((s) => ({ ...s, [f.name]: e.target.value }))}
                  className="erp-input"
                >
                  <option value="">Select Contractor</option>
                  {contractors.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              ) : f.type === 'material' ? (
                <select
                  value={formState[f.name] ?? ''}
                  onChange={(e) => setFormState((s) => ({ ...s, [f.name]: e.target.value }))}
                  className="erp-input"
                >
                  <option value="">Select Material</option>
                  {materials.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.baseUnit})
                    </option>
                  ))}
                </select>
              ) : f.type === 'checkbox' ? (
                <input
                  type="checkbox"
                  checked={Boolean(formState[f.name])}
                  onChange={(e) => setFormState((s) => ({ ...s, [f.name]: e.target.checked }))}
                  className="h-4 w-4 accent-[#F59E0B]"
                />
              ) : (
                <input
                  type={f.type}
                  value={formState[f.name] ?? ''}
                  onChange={(e) =>
                    setFormState((s) => ({
                      ...s,
                      [f.name]: f.type === 'number' ? Number(e.target.value) : e.target.value,
                    }))
                  }
                  placeholder={f.placeholder}
                  className="erp-input"
                />
              )}
            </div>
          ))}
        </div>
      </Modal>

      {/* View Details Modal */}
      <Modal
        open={modalMode === 'view' && Boolean(selected)}
        onClose={() => setModalMode(null)}
        title={selected?.referenceNumber ? `${entityType} — ${selected.referenceNumber}` : `${entityType} Details`}
        size="md"
        footer={
          <>
            {canEdit && selected && (
              <button
                type="button"
                onClick={() => openEdit(selected)}
                className="erp-btn-secondary"
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
            )}
            <button type="button" onClick={() => setModalMode(null)} className="erp-btn-primary">
              Close
            </button>
          </>
        }
      >
        {selected && (
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
            {columns.map((c) => {
              const v = (selected as any)[c.key]
              return (
                <div key={c.key} className="border-b border-default pb-1.5">
                  <dt className="text-muted-ink text-[11px] uppercase">{c.header}</dt>
                  <dd className="text-primary-ink font-medium mt-0.5 break-words">
                    {c.type === 'currency'
                      ? formatINR(Number(v) || 0)
                      : c.type === 'date'
                        ? formatDate(v)
                        : c.type === 'status'
                          ? <StatusBadge status={v} />
                          : c.type === 'project'
                            ? projectMap.get(v) ?? v ?? '—'
                            : c.type === 'client'
                              ? clientMap.get(v) ?? v ?? '—'
                              : c.type === 'supplier'
                                ? supplierMap.get(v) ?? v ?? '—'
                                : c.type === 'contractor'
                                  ? contractorMap.get(v) ?? v ?? '—'
                                  : String(v ?? '—')}
                  </dd>
                </div>
              )
            })}
          </dl>
        )}
      </Modal>
    </div>
  )
}
