import { useLiveQuery } from 'dexie-react-hooks'
import { CheckCircle2, Camera } from 'lucide-react'
import { toast } from 'sonner'
import { db } from '@/database/db'
import { CrudModulePage } from '@/components/common/CrudModulePage'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { WEATHER_OPTIONS } from '@/config/constants'
import { approveDPR } from '@/services/business/erpService'
import { formatDate } from '@/utils/format'

export function DailyProgressPage() {
  return (
    <CrudModulePage
      title="Daily Progress Reports (DPR)"
      subtitle="Draft DPRs do not affect project progress. Approving a DPR posts reported progress to the project."
      table={db.dailyProgress}
      entityType="DPR"
      refPrefix="DPR"
      kpiCards={(rows) => [
        { label: 'Total DPRs', value: rows.length },
        { label: 'Approved', value: rows.filter((r) => r.status === 'Approved').length, tone: 'success' },
        { label: 'Pending Review', value: rows.filter((r) => r.status === 'Submitted' || r.status === 'Under review').length, tone: 'warning' },
        { label: 'Drafts', value: rows.filter((r) => r.status === 'Draft').length },
      ]}
      columns={[
        { key: 'referenceNumber', header: 'DPR #', type: 'mono' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'reportDate', header: 'Date', type: 'date' },
        { key: 'engineerName', header: 'Engineer' },
        { key: 'labourCount', header: 'Labour', type: 'number' },
        { key: 'weather', header: 'Weather' },
        { key: 'progressPct', header: 'Progress %', type: 'number' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      extraRowActions={(row) =>
        row.status !== 'Approved' ? (
          <button
            type="button"
            title="Approve DPR & post progress"
            onClick={async () => {
              const res = await approveDPR(row.id)
              if (res.ok) toast.success(res.message)
              else toast.error(res.message)
            }}
            className="p-1 rounded hover:bg-emerald-100 text-emerald-700 cursor-pointer"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
          </button>
        ) : null
      }
      formFields={[
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'reportDate', label: 'Report Date', type: 'date', required: true },
        { name: 'engineerName', label: 'Site Engineer', type: 'text', required: true },
        { name: 'shift', label: 'Shift', type: 'select', options: ['Day', 'Night', 'General'], defaultValue: 'Day' },
        { name: 'weather', label: 'Weather', type: 'select', options: WEATHER_OPTIONS, defaultValue: 'Clear & Sunny' },
        { name: 'labourCount', label: 'Total Labour', type: 'number', required: true },
        { name: 'progressPct', label: 'Reported Progress (%)', type: 'number', required: true },
        { name: 'activitiesSummary', label: 'Work Activities Completed', type: 'textarea', required: true },
        { name: 'materialsConsumedSummary', label: 'Materials Consumed', type: 'textarea' },
        { name: 'equipmentUsedSummary', label: 'Equipment Used', type: 'text' },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Submitted', 'Under review', 'Approved', 'Returned for correction'], defaultValue: 'Draft' },
      ]}
    />
  )
}

export function MeasurementsPage() {
  return (
    <CrudModulePage
      title="Measurement Book (MB)"
      subtitle="Field quantity measurements (count, linear, area, volume, weight) linked to BOQ items"
      table={db.measurements}
      entityType="Measurement"
      refPrefix="MB"
      columns={[
        { key: 'referenceNumber', header: 'MB #', type: 'mono' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'boqItemCode', header: 'BOQ Code', type: 'mono' },
        { key: 'location', header: 'Location' },
        { key: 'method', header: 'Method' },
        { key: 'netQty', header: 'Net Qty', type: 'number' },
        { key: 'unit', header: 'Unit' },
        { key: 'billedQty', header: 'Billed', type: 'number' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'boqItemCode', label: 'BOQ Item Code', type: 'text', required: true },
        { name: 'boqDescription', label: 'Description', type: 'text', required: true },
        { name: 'measurementDate', label: 'Measurement Date', type: 'date', required: true },
        { name: 'location', label: 'Work Location', type: 'text', required: true },
        { name: 'method', label: 'Method', type: 'select', options: ['Count', 'Linear', 'Area', 'Volume', 'Weight', 'Manual'], defaultValue: 'Area' },
        { name: 'nos', label: 'Nos', type: 'number', defaultValue: 1 },
        { name: 'length', label: 'Length', type: 'number', defaultValue: 1 },
        { name: 'breadth', label: 'Breadth', type: 'number', defaultValue: 1 },
        { name: 'height', label: 'Height / Depth', type: 'number', defaultValue: 1 },
        { name: 'netQty', label: 'Net Quantity', type: 'number', required: true },
        { name: 'unit', label: 'Unit', type: 'text', required: true, defaultValue: 'sqm' },
        { name: 'recordedBy', label: 'Recorded By', type: 'text', required: true },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Submitted', 'Verified', 'Certified', 'Rejected', 'Billed'], defaultValue: 'Draft' },
      ]}
    />
  )
}

export function SiteDiaryPage() {
  return (
    <CrudModulePage
      title="Site Diary"
      subtitle="Chronological daily site log of weather, visitors, deliveries, and interruptions"
      table={db.siteDiaries}
      entityType="SiteDiary"
      columns={[
        { key: 'date', header: 'Date', type: 'date' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'engineerName', header: 'Engineer' },
        { key: 'weather', header: 'Weather' },
        { key: 'activities', header: 'Activities' },
        { key: 'visitors', header: 'Visitors' },
        { key: 'deliveries', header: 'Deliveries' },
      ]}
      formFields={[
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'date', label: 'Date', type: 'date', required: true },
        { name: 'engineerName', label: 'Engineer', type: 'text', required: true },
        { name: 'weather', label: 'Weather', type: 'select', options: WEATHER_OPTIONS },
        { name: 'activities', label: 'Site Activities', type: 'textarea', required: true },
        { name: 'visitors', label: 'Visitors', type: 'text' },
        { name: 'deliveries', label: 'Deliveries', type: 'text' },
        { name: 'problems', label: 'Problems Encountered', type: 'textarea' },
      ]}
    />
  )
}

export function SiteInstructionsPage() {
  return (
    <CrudModulePage
      title="Site Instructions"
      subtitle="Formal engineering and PM instructions issued to site teams"
      table={db.siteInstructions}
      entityType="SiteInstruction"
      refPrefix="SI"
      columns={[
        { key: 'referenceNumber', header: 'SI #', type: 'mono' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'subject', header: 'Subject' },
        { key: 'issuedBy', header: 'Issued By' },
        { key: 'issuedTo', header: 'Issued To' },
        { key: 'dueDate', header: 'Due Date', type: 'date' },
        { key: 'priority', header: 'Priority', type: 'status' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'subject', label: 'Subject', type: 'text', required: true },
        { name: 'details', label: 'Detailed Instruction', type: 'textarea', required: true },
        { name: 'issuedBy', label: 'Issued By', type: 'text', required: true },
        { name: 'issuedTo', label: 'Issued To', type: 'text', required: true },
        { name: 'instructionDate', label: 'Date', type: 'date', required: true },
        { name: 'dueDate', label: 'Due Date', type: 'date', required: true },
        { name: 'priority', label: 'Priority', type: 'select', options: ['Low', 'Medium', 'High', 'Critical'], defaultValue: 'Medium' },
        { name: 'status', label: 'Status', type: 'select', options: ['Issued', 'Acknowledged', 'In progress', 'Completed', 'Closed', 'Cancelled'], defaultValue: 'Issued' },
      ]}
    />
  )
}

export function SiteIssuesPage() {
  return (
    <CrudModulePage
      title="Site Issues Register"
      subtitle="Track blockers, material delays, utility clashes, and site escalations"
      table={db.siteIssues}
      entityType="SiteIssue"
      refPrefix="ISS"
      columns={[
        { key: 'referenceNumber', header: 'Issue #', type: 'mono' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'category', header: 'Category' },
        { key: 'title', header: 'Title' },
        { key: 'assignedTo', header: 'Assigned To' },
        { key: 'priority', header: 'Priority', type: 'status' },
        { key: 'dueDate', header: 'Due', type: 'date' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'category', label: 'Category', type: 'text', required: true },
        { name: 'title', label: 'Title', type: 'text', required: true },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'reportedBy', label: 'Reported By', type: 'text', required: true },
        { name: 'assignedTo', label: 'Assigned To', type: 'text', required: true },
        { name: 'raisedDate', label: 'Raised Date', type: 'date', required: true },
        { name: 'dueDate', label: 'Due Date', type: 'date' },
        { name: 'priority', label: 'Priority', type: 'select', options: ['Low', 'Medium', 'High', 'Critical'], defaultValue: 'Medium' },
        { name: 'status', label: 'Status', type: 'select', options: ['Open', 'In progress', 'Resolved', 'Closed'], defaultValue: 'Open' },
      ]}
    />
  )
}

export function RFIPage() {
  return (
    <CrudModulePage
      title="Requests for Information (RFI)"
      subtitle="Technical clarifications linked to drawings, specifications, and BOQ items"
      table={db.rfis}
      entityType="RFI"
      refPrefix="RFI"
      columns={[
        { key: 'referenceNumber', header: 'RFI #', type: 'mono' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'subject', header: 'Subject' },
        { key: 'relatedDrawing', header: 'Drawing', type: 'mono' },
        { key: 'raisedBy', header: 'Raised By' },
        { key: 'assignedTo', header: 'Assigned To' },
        { key: 'dueDate', header: 'Due Date', type: 'date' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'subject', label: 'Subject', type: 'text', required: true },
        { name: 'question', label: 'Technical Question', type: 'textarea', required: true },
        { name: 'relatedDrawing', label: 'Related Drawing', type: 'text' },
        { name: 'raisedBy', label: 'Raised By', type: 'text', required: true },
        { name: 'assignedTo', label: 'Assigned To', type: 'text', required: true },
        { name: 'raisedDate', label: 'Raised Date', type: 'date', required: true },
        { name: 'dueDate', label: 'Due Date', type: 'date', required: true },
        { name: 'response', label: 'Response', type: 'textarea' },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Open', 'Awaiting response', 'Responded', 'Under review', 'Closed', 'Overdue'], defaultValue: 'Open' },
      ]}
    />
  )
}

export function SitePhotosPage() {
  const photos = useLiveQuery(() => db.sitePhotos.toArray(), [], [])
  const projects = useLiveQuery(() => db.projects.toArray(), [], [])
  const projMap = new Map(projects.map((p) => [p.id, p.name]))

  return (
    <div>
      <PageHeader
        title="Site Progress Photographs"
        subtitle="Categorized construction stage photography and visual inspection records (demo gallery)"
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {photos.map((ph) => (
          <div key={ph.id} className="erp-card overflow-hidden">
            <div
              className="h-36 flex flex-col items-center justify-center text-white p-4 relative"
              style={{ backgroundColor: ph.accentColor ?? '#172B42' }}
            >
              <Camera className="h-7 w-7 opacity-60 mb-1" />
              <span className="text-[11px] uppercase tracking-wider font-semibold opacity-90">{ph.category}</span>
              <span className="text-[10px] opacity-75 mt-0.5">{ph.location}</span>
            </div>
            <div className="p-3 text-xs space-y-1">
              <div className="font-semibold text-primary-ink line-clamp-2">{ph.caption}</div>
              <div className="text-[11px] text-muted-ink truncate">{projMap.get(ph.projectId) ?? '—'}</div>
              <div className="flex items-center justify-between pt-1 text-[10.5px] text-muted-ink">
                <span>{formatDate(ph.photoDate)}</span>
                <StatusBadge status={ph.category} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
