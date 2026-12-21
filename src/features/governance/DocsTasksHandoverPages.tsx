import { useLiveQuery } from 'dexie-react-hooks'
import { useNavigate } from 'react-router-dom'
import { CheckCheck } from 'lucide-react'
import { toast } from 'sonner'
import { db } from '@/database/db'
import { CrudModulePage } from '@/components/common/CrudModulePage'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { DRAWING_DISCIPLINES } from '@/config/constants'
import { formatDate } from '@/utils/format'

export function DocumentsPage({ categoryFilter, expiryOnly = false }: { categoryFilter?: string; expiryOnly?: boolean }) {
  return (
    <CrudModulePage
      title={expiryOnly ? 'Document Expiry Tracker' : categoryFilter ? `Documents — ${categoryFilter}` : 'Document Centre'}
      subtitle="Centralized project documents, approvals, contracts, and revision tracking"
      table={db.documents}
      entityType="Document"
      refPrefix="DOC"
      filterFn={(r) => {
        if (expiryOnly) return Boolean(r.expiryDate)
        if (categoryFilter) return r.category.toLowerCase().includes(categoryFilter.toLowerCase())
        return true
      }}
      columns={[
        { key: 'referenceNumber', header: 'Doc ID', type: 'mono' },
        { key: 'title', header: 'Document Title' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'category', header: 'Category' },
        { key: 'revision', header: 'Rev', type: 'mono' },
        { key: 'uploadDate', header: 'Uploaded', type: 'date' },
        { key: 'expiryDate', header: 'Expiry', type: 'date' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'title', label: 'Document Title', type: 'text', required: true },
        { name: 'projectId', label: 'Project', type: 'project' },
        { name: 'category', label: 'Category', type: 'select', options: ['Client agreements', 'Construction contracts', 'Tender documents', 'Architectural drawings', 'Structural drawings', 'Site documents', 'Approval documents', 'Quality records', 'Safety records', 'Handover documents'], required: true },
        { name: 'revision', label: 'Revision', type: 'text', defaultValue: 'R1' },
        { name: 'uploadDate', label: 'Upload Date', type: 'date', required: true },
        { name: 'uploadedBy', label: 'Uploaded By', type: 'text', defaultValue: 'Divya Bharathi' },
        { name: 'expiryDate', label: 'Expiry Date', type: 'date' },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Under review', 'Approved', 'Rejected', 'Superseded', 'Expired', 'Archived'], defaultValue: 'Approved' },
      ]}
    />
  )
}

export function DrawingsPage() {
  return (
    <CrudModulePage
      title="Construction Drawing Revision Control"
      subtitle="Track architectural, structural, civil, and MEP drawing revisions (IFC / Approved / Superseded)"
      table={db.drawings}
      entityType="Drawing"
      refPrefix="DRW"
      columns={[
        { key: 'drawingNumber', header: 'Drawing #', type: 'mono' },
        { key: 'title', header: 'Title' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'discipline', header: 'Discipline' },
        { key: 'revision', header: 'Rev', type: 'mono' },
        { key: 'preparedBy', header: 'Prepared By' },
        { key: 'issueDate', header: 'Issue Date', type: 'date' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'drawingNumber', label: 'Drawing Number', type: 'text', required: true },
        { name: 'title', label: 'Drawing Title', type: 'text', required: true },
        { name: 'discipline', label: 'Discipline', type: 'select', options: DRAWING_DISCIPLINES, required: true },
        { name: 'revision', label: 'Revision', type: 'text', defaultValue: 'R1', required: true },
        { name: 'revisionNotes', label: 'Revision Description', type: 'textarea' },
        { name: 'preparedBy', label: 'Prepared By', type: 'text', defaultValue: 'Deepak Raj' },
        { name: 'issueDate', label: 'Issue Date', type: 'date', required: true },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Issued for review', 'Approved', 'Issued for construction', 'Superseded', 'As-built'], defaultValue: 'Issued for review' },
      ]}
    />
  )
}

export function TasksPage() {
  return (
    <CrudModulePage
      title="Tasks & Action Items"
      subtitle="Assign and track construction site and office follow-up tasks"
      table={db.tasks}
      entityType="Task"
      refPrefix="TSK"
      columns={[
        { key: 'referenceNumber', header: 'Task ID', type: 'mono' },
        { key: 'title', header: 'Task Title' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'assignedTo', header: 'Assigned To' },
        { key: 'dueDate', header: 'Due Date', type: 'date' },
        { key: 'priority', header: 'Priority', type: 'status' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'title', label: 'Task Title', type: 'text', required: true },
        { name: 'projectId', label: 'Project', type: 'project' },
        { name: 'assignedTo', label: 'Assigned To', type: 'text', required: true },
        { name: 'startDate', label: 'Start Date', type: 'date' },
        { name: 'dueDate', label: 'Due Date', type: 'date', required: true },
        { name: 'priority', label: 'Priority', type: 'select', options: ['Low', 'Medium', 'High', 'Critical'], defaultValue: 'Medium' },
        { name: 'status', label: 'Status', type: 'select', options: ['Pending', 'In progress', 'Blocked', 'Completed', 'Overdue', 'Cancelled'], defaultValue: 'Pending' },
        { name: 'description', label: 'Notes', type: 'textarea' },
      ]}
    />
  )
}

export function NotificationsPage() {
  const navigate = useNavigate()
  const notifications = useLiveQuery(() => db.notifications.toArray(), [], [])

  const markAllRead = async () => {
    await Promise.all(notifications.map((n) => db.notifications.update(n.id, { read: true })))
    toast.success('All notifications marked as read.')
  }

  return (
    <div>
      <PageHeader
        title="Notifications & Reminders"
        subtitle="Active operational alerts generated across inventory, schedule, procurement, finance, and QA/QC"
        actions={
          <button type="button" onClick={markAllRead} className="erp-btn-secondary">
            <CheckCheck className="h-4 w-4" /> Mark All Read
          </button>
        }
      />
      <div className="erp-card divide-y divide-[var(--border)]">
        {notifications.map((n) => (
          <div
            key={n.id}
            onClick={async () => {
              await db.notifications.update(n.id, { read: true })
              if (n.route) navigate(n.route)
            }}
            className={`px-4 py-3 flex items-start justify-between gap-4 cursor-pointer hover:bg-surface-elevated ${
              !n.read ? 'bg-amber-50/40 dark:bg-amber-950/20' : ''
            }`}
          >
            <div>
              <div className="flex items-center gap-2">
                {!n.read && <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />}
                <span className="text-xs font-bold text-primary-ink">{n.title}</span>
                <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-surface-elevated border border-default text-muted-ink">{n.category}</span>
              </div>
              <p className="text-xs text-muted-ink mt-0.5">{n.description}</p>
            </div>
            <div className="flex flex-col items-end gap-1 shrink-0">
              <StatusBadge status={n.priority} />
              <span className="text-[10.5px] text-muted-ink">{formatDate(n.createdAt)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function HandoverPage({ title = 'Project Completion & Handover' }: { title?: string }) {
  return (
    <CrudModulePage
      title={title}
      subtitle="Structured completion checklists, snag clearance verification, and handover sign-off"
      table={db.handovers}
      entityType="Handover"
      refPrefix="HO"
      columns={[
        { key: 'referenceNumber', header: 'HO #', type: 'mono' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'clientId', header: 'Client', type: 'client' },
        { key: 'plannedHandoverDate', header: 'Planned Date', type: 'date' },
        { key: 'checklistCompleted', header: 'Checklist Done', type: 'number' },
        { key: 'openSnags', header: 'Open Snags', type: 'number' },
        { key: 'dlpMonths', header: 'DLP (Mo)', type: 'number' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'clientId', label: 'Client', type: 'client', required: true },
        { name: 'plannedHandoverDate', label: 'Planned Handover Date', type: 'date', required: true },
        { name: 'responsibleManager', label: 'Responsible Manager', type: 'text', required: true },
        { name: 'checklistCompleted', label: 'Checklist Completed', type: 'number', defaultValue: 0 },
        { name: 'checklistTotal', label: 'Checklist Total', type: 'number', defaultValue: 13 },
        { name: 'openSnags', label: 'Open Snags', type: 'number', defaultValue: 0 },
        { name: 'dlpMonths', label: 'DLP (Months)', type: 'number', defaultValue: 12 },
        { name: 'status', label: 'Status', type: 'select', options: ['Preparing', 'Inspection pending', 'Snag clearance pending', 'Ready for handover', 'Handed over', 'Closed'], defaultValue: 'Preparing' },
      ]}
    />
  )
}

export function WarrantyPage({ recordType }: { recordType?: 'Warranty' | 'DLP' }) {
  return (
    <CrudModulePage
      title={recordType === 'DLP' ? 'Defect Liability Period (DLP) Register' : 'Warranty Tracking Register'}
      subtitle="Post-handover warranty terms, responsible parties, and expiry tracking"
      table={db.warranties}
      entityType="Warranty"
      refPrefix="WAR"
      filterFn={recordType ? (r) => r.recordType === recordType : undefined}
      defaultValues={{ recordType: recordType ?? 'Warranty' }}
      columns={[
        { key: 'referenceNumber', header: 'Ref #', type: 'mono' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'item', header: 'Covered Item / Period' },
        { key: 'responsibleParty', header: 'Responsible Party' },
        { key: 'startDate', header: 'Start Date', type: 'date' },
        { key: 'expiryDate', header: 'Expiry Date', type: 'date' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'clientId', label: 'Client', type: 'client', required: true },
        { name: 'recordType', label: 'Type', type: 'select', options: ['Warranty', 'DLP'], defaultValue: 'Warranty' },
        { name: 'item', label: 'Warranty Item / Scope', type: 'text', required: true },
        { name: 'responsibleParty', label: 'Responsible Party', type: 'text', required: true },
        { name: 'startDate', label: 'Start Date', type: 'date', required: true },
        { name: 'expiryDate', label: 'Expiry Date', type: 'date', required: true },
        { name: 'coverage', label: 'Coverage Terms', type: 'textarea' },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Expiring soon', 'Expired', 'Claimed'], defaultValue: 'Active' },
      ]}
    />
  )
}
