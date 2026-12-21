import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/database/db'
import { PageHeader } from '@/components/common/PageHeader'
import { DataTable } from '@/components/tables/DataTable'
import { formatDate } from '@/utils/format'
import type { ColumnDef } from '@tanstack/react-table'
import type { ActivityLog } from '@/types/erp'

export function ActivityPage() {
  const logs = useLiveQuery(() => db.activityLogs.reverse().toArray(), [], [])

  const columns: ColumnDef<ActivityLog>[] = [
    { accessorKey: 'timestamp', header: 'Timestamp', cell: ({ row }) => formatDate(row.original.timestamp, 'dd MMM yyyy HH:mm') },
    { accessorKey: 'userName', header: 'User' },
    { accessorKey: 'role', header: 'Role' },
    { accessorKey: 'action', header: 'Action', cell: ({ row }) => <span className="font-mono-tech text-[11px] font-semibold">{row.original.action}</span> },
    { accessorKey: 'entityType', header: 'Entity' },
    { accessorKey: 'entityRef', header: 'Reference', cell: ({ row }) => <span className="font-mono-tech text-[11px]">{row.original.entityRef}</span> },
    { accessorKey: 'description', header: 'Description' },
  ]

  return (
    <div>
      <PageHeader
        title="Activity Centre"
        subtitle="Chronological demonstration audit history recorded across LEO Construction ERP"
      />
      <DataTable title="Activity Log" data={logs} columns={columns} />
    </div>
  )
}
