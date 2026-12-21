import { useMemo, useState, type ReactNode } from 'react'
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
  type VisibilityState,
} from '@tanstack/react-table'
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Download,
  FileSpreadsheet,
  FileText,
  Printer,
  RotateCcw,
  Search,
} from 'lucide-react'
import { useAppStore } from '@/stores/appStore'
import { exportToCSV, exportToExcel, exportToPDF, type ExportColumn } from '@/services/export/exportService'
import { cn } from '@/utils/cn'

interface DataTableProps<T extends { id?: string }> {
  data: T[]
  columns: ColumnDef<T, any>[]
  title?: string
  exportColumns?: ExportColumn<T>[]
  searchPlaceholder?: string
  initialPageSize?: number
  toolbarExtra?: ReactNode
  emptyMessage?: string
  onRowClick?: (row: T) => void
}

export function DataTable<T extends { id?: string }>({
  data,
  columns,
  title = 'Export',
  exportColumns,
  searchPlaceholder = 'Search records...',
  initialPageSize = 12,
  toolbarExtra,
  emptyMessage = 'No matching records found.',
  onRowClick,
}: DataTableProps<T>) {
  const density = useAppStore((s) => s.tableDensity)
  const [sorting, setSorting] = useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [showColMenu, setShowColMenu] = useState(false)

  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter, columnVisibility },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: initialPageSize } },
  })

  const filteredRows = useMemo(
    () => table.getFilteredRowModel().rows.map((r) => r.original),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [table.getFilteredRowModel().rows]
  )

  const resolvedExportCols: ExportColumn<T>[] = useMemo(() => {
    if (exportColumns) return exportColumns
    return columns
      .filter((c: any) => c.accessorKey && typeof c.header === 'string')
      .map((c: any) => ({ header: c.header as string, accessor: c.accessorKey as keyof T }))
  }, [exportColumns, columns])

  const cellPad = density === 'compact' ? 'px-2.5 py-1.5' : 'px-3 py-2.5'

  return (
    <div className="erp-card overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 px-3 py-2.5 border-b border-default bg-surface-elevated">
        <div className="flex items-center gap-2 flex-1 min-w-0 flex-wrap">
          <div className="relative w-full sm:w-64">
            <Search className="h-3.5 w-3.5 text-muted-ink absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={globalFilter ?? ''}
              onChange={(e) => setGlobalFilter(e.target.value)}
              placeholder={searchPlaceholder}
              className="erp-input pl-8 py-1.5 text-xs"
            />
          </div>
          {toolbarExtra}
          {globalFilter && (
            <button
              type="button"
              onClick={() => setGlobalFilter('')}
              className="erp-btn-secondary py-1 px-2 text-xs"
              title="Reset search"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap shrink-0 relative">
          <button
            type="button"
            onClick={() => setShowColMenu((v) => !v)}
            className="erp-btn-secondary py-1 px-2 text-xs"
            title="Column visibility"
          >
            <Columns3 className="h-3.5 w-3.5" /> Columns
          </button>
          {showColMenu && (
            <div className="absolute right-0 top-9 z-30 w-52 erp-card shadow-lg p-2 max-h-64 overflow-y-auto">
              <div className="text-[11px] font-semibold text-muted-ink uppercase px-1.5 mb-1">
                Toggle Columns
              </div>
              {table.getAllLeafColumns().map((col) => {
                if (col.id === 'actions') return null
                return (
                  <label
                    key={col.id}
                    className="flex items-center gap-2 px-1.5 py-1 text-xs rounded hover:bg-surface-elevated cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={col.getIsVisible()}
                      onChange={col.getToggleVisibilityHandler()}
                    />
                    <span className="truncate">{typeof col.columnDef.header === 'string' ? col.columnDef.header : col.id}</span>
                  </label>
                )
              })}
            </div>
          )}

          {resolvedExportCols.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => exportToCSV(title.toLowerCase().replace(/\s+/g, '-'), filteredRows, resolvedExportCols)}
                className="erp-btn-secondary py-1 px-2 text-xs"
                title="Export CSV"
              >
                <Download className="h-3.5 w-3.5" /> CSV
              </button>
              <button
                type="button"
                onClick={() => exportToExcel(title.toLowerCase().replace(/\s+/g, '-'), title, filteredRows, resolvedExportCols)}
                className="erp-btn-secondary py-1 px-2 text-xs"
                title="Export Excel"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" /> Excel
              </button>
              <button
                type="button"
                onClick={() =>
                  exportToPDF({
                    filename: title.toLowerCase().replace(/\s+/g, '-'),
                    title,
                    rows: filteredRows,
                    columns: resolvedExportCols,
                  })
                }
                className="erp-btn-secondary py-1 px-2 text-xs"
                title="Export PDF"
              >
                <FileText className="h-3.5 w-3.5" /> PDF
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="erp-btn-secondary py-1 px-2 text-xs no-print"
                title="Print"
              >
                <Printer className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Scrollable Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-surface-elevated border-b border-default sticky top-0 z-10">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((header) => {
                  const canSort = header.column.getCanSort()
                  return (
                    <th
                      key={header.id}
                      className={cn(
                        'text-[11px] font-semibold uppercase tracking-wide text-muted-ink whitespace-nowrap select-none',
                        cellPad,
                        canSort && 'cursor-pointer hover:text-primary-ink'
                      )}
                      onClick={canSort ? header.column.getToggleSortingHandler() : undefined}
                    >
                      <div className="inline-flex items-center gap-1">
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {canSort && <ArrowUpDown className="h-3 w-3 opacity-50" />}
                      </div>
                    </th>
                  )
                })}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-xs text-muted-ink">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                  className={cn(
                    'hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors',
                    onRowClick && 'cursor-pointer'
                  )}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className={cn('text-[12.5px] text-primary-ink align-middle', cellPad)}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3 py-2 border-t border-default bg-surface-elevated text-xs text-muted-ink">
        <div className="flex items-center gap-2">
          <span className="tabular-nums">
            Showing {table.getRowModel().rows.length} of {filteredRows.length} records
          </span>
          <select
            value={table.getState().pagination.pageSize}
            onChange={(e) => table.setPageSize(Number(e.target.value))}
            className="erp-input py-0.5 px-1.5 text-xs w-auto"
          >
            {[10, 12, 25, 50, 100].map((s) => (
              <option key={s} value={s}>
                {s} / page
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
            className="erp-btn-secondary py-1 px-2 text-xs disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Prev
          </button>
          <span className="px-2 tabular-nums">
            Page {table.getState().pagination.pageIndex + 1} of {Math.max(1, table.getPageCount())}
          </span>
          <button
            type="button"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
            className="erp-btn-secondary py-1 px-2 text-xs disabled:opacity-40"
          >
            Next <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
