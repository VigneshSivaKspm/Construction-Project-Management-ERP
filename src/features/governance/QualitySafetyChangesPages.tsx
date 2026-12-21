import { CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'
import { db } from '@/database/db'
import { CrudModulePage } from '@/components/common/CrudModulePage'
import { PPE_CATEGORIES } from '@/config/constants'
import { approveVariationOrder } from '@/services/business/erpService'
import { formatINRCompact, sumMoney } from '@/utils/format'

export function QualityInspectionsPage({ title = 'Quality Inspection Requests (QA/QC)' }: { title?: string }) {
  return (
    <CrudModulePage
      title={title}
      subtitle="Configurable QA/QC inspection checklists — demonstration records only"
      table={db.qualityInspections}
      entityType="QualityInspection"
      refPrefix="QI"
      columns={[
        { key: 'referenceNumber', header: 'QI #', type: 'mono' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'inspectionType', header: 'Type' },
        { key: 'workActivity', header: 'Activity' },
        { key: 'inspectionDate', header: 'Date', type: 'date' },
        { key: 'inspector', header: 'Inspector' },
        { key: 'result', header: 'Result', type: 'status' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'inspectionType', label: 'Inspection Type', type: 'select', options: ['Material receiving inspection', 'Foundation inspection', 'Reinforcement inspection', 'Formwork inspection', 'Concrete work inspection', 'Masonry inspection', 'Waterproofing inspection', 'Electrical inspection', 'Plumbing inspection', 'Finishing inspection', 'Final inspection'], required: true },
        { name: 'workActivity', label: 'Work Activity', type: 'text', required: true },
        { name: 'requestedDate', label: 'Requested Date', type: 'date', required: true },
        { name: 'inspectionDate', label: 'Inspection Date', type: 'date' },
        { name: 'inspector', label: 'Inspector', type: 'text', defaultValue: 'Anitha Krishnan' },
        { name: 'result', label: 'Result', type: 'select', options: ['Pending', 'Pass', 'Fail', 'Conditional'], defaultValue: 'Pending' },
        { name: 'status', label: 'Status', type: 'select', options: ['Requested', 'Scheduled', 'In progress', 'Passed', 'Failed', 'Reinspection required', 'Closed'], defaultValue: 'Requested' },
      ]}
    />
  )
}

export function MaterialTestsPage() {
  return (
    <CrudModulePage
      title="Material Testing Records"
      subtitle="Fictional laboratory cube, steel, soil, and aggregate test records (not certified lab certificates)"
      table={db.materialTests}
      entityType="MaterialTest"
      refPrefix="TST"
      columns={[
        { key: 'referenceNumber', header: 'Test #', type: 'mono' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'materialName', header: 'Material' },
        { key: 'batchRef', header: 'Batch', type: 'mono' },
        { key: 'testType', header: 'Test Type' },
        { key: 'testDate', header: 'Test Date', type: 'date' },
        { key: 'recordedResult', header: 'Result Value' },
        { key: 'result', header: 'Pass/Fail', type: 'status' },
      ]}
      formFields={[
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'materialName', label: 'Material Name', type: 'text', required: true },
        { name: 'batchRef', label: 'Batch Reference', type: 'text', required: true },
        { name: 'testType', label: 'Test Type', type: 'select', options: ['Concrete cube test record', 'Slump test record', 'Steel test certificate record', 'Soil test record', 'Aggregate test record', 'Cement test certificate record', 'Water quality test record'], required: true },
        { name: 'sampleDate', label: 'Sample Date', type: 'date', required: true },
        { name: 'testDate', label: 'Test Date', type: 'date', required: true },
        { name: 'laboratory', label: 'Testing Laboratory', type: 'text' },
        { name: 'acceptanceCriteria', label: 'Acceptance Criteria', type: 'text' },
        { name: 'recordedResult', label: 'Recorded Result', type: 'text', required: true },
        { name: 'result', label: 'Assessment', type: 'select', options: ['Pass', 'Fail', 'Pending'], defaultValue: 'Pending' },
      ]}
    />
  )
}

export function NCRPage({ title = 'Non-Conformance Reports (NCR)' }: { title?: string }) {
  return (
    <CrudModulePage
      title={title}
      subtitle="Track quality non-conformances, root causes, and verified corrective actions"
      table={db.ncrs}
      entityType="NCR"
      refPrefix="NCR"
      columns={[
        { key: 'referenceNumber', header: 'NCR #', type: 'mono' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'workActivity', header: 'Activity' },
        { key: 'severity', header: 'Severity', type: 'status' },
        { key: 'responsibleParty', header: 'Responsible' },
        { key: 'dueDate', header: 'Due Date', type: 'date' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'workActivity', label: 'Work Activity', type: 'text', required: true },
        { name: 'description', label: 'Non-Conformance Description', type: 'textarea', required: true },
        { name: 'severity', label: 'Severity', type: 'select', options: ['Low', 'Medium', 'High', 'Critical'], defaultValue: 'Medium' },
        { name: 'responsibleParty', label: 'Responsible Party', type: 'text', required: true },
        { name: 'correctiveAction', label: 'Corrective Action', type: 'textarea', required: true },
        { name: 'raisedDate', label: 'Raised Date', type: 'date', required: true },
        { name: 'dueDate', label: 'Due Date', type: 'date', required: true },
        { name: 'status', label: 'Status', type: 'select', options: ['Open', 'Under investigation', 'Corrective action assigned', 'Correction in progress', 'Verification pending', 'Closed', 'Reopened'], defaultValue: 'Open' },
      ]}
    />
  )
}

export function SnagsPage({ title = 'Snag Lists & Defect Clearance' }: { title?: string }) {
  return (
    <CrudModulePage
      title={title}
      subtitle="Pre-handover defect tracking with responsible contractors and verification status"
      table={db.snags}
      entityType="Snag"
      refPrefix="SNG"
      columns={[
        { key: 'referenceNumber', header: 'Snag #', type: 'mono' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'location', header: 'Location' },
        { key: 'description', header: 'Defect Description' },
        { key: 'category', header: 'Category' },
        { key: 'responsibleContractor', header: 'Contractor' },
        { key: 'priority', header: 'Priority', type: 'status' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'location', label: 'Floor / Room / Location', type: 'text', required: true },
        { name: 'description', label: 'Defect Description', type: 'textarea', required: true },
        { name: 'category', label: 'Category', type: 'text', required: true },
        { name: 'responsibleContractor', label: 'Responsible Contractor', type: 'text', required: true },
        { name: 'priority', label: 'Priority', type: 'select', options: ['Low', 'Medium', 'High', 'Critical'], defaultValue: 'Medium' },
        { name: 'raisedDate', label: 'Raised Date', type: 'date', required: true },
        { name: 'dueDate', label: 'Due Date', type: 'date' },
        { name: 'status', label: 'Status', type: 'select', options: ['Open', 'Assigned', 'In progress', 'Rectified', 'Verification pending', 'Closed', 'Reopened'], defaultValue: 'Open' },
      ]}
    />
  )
}

export function SafetyPage({ recordType, title }: { recordType: 'Inspection' | 'Observation' | 'Incident' | 'Toolbox' | 'Induction' | 'PPE'; title: string }) {
  return (
    <CrudModulePage
      title={title}
      subtitle="Fictional safety recordkeeping — does not replace qualified site safety officers or statutory inspections"
      table={db.safetyRecords}
      entityType={`Safety ${recordType}`}
      refPrefix={recordType === 'Incident' ? 'INC' : recordType === 'Toolbox' ? 'TBM' : recordType === 'PPE' ? 'PPE' : 'SFO'}
      filterFn={(r) => r.recordType === recordType}
      defaultValues={{ recordType }}
      columns={[
        { key: 'referenceNumber', header: 'Ref #', type: 'mono' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'date', header: 'Date', type: 'date' },
        { key: 'category', header: 'Category' },
        { key: 'title', header: 'Title / Summary' },
        { key: 'severity', header: 'Severity', type: 'status' },
        { key: 'reportedBy', header: 'Reported By' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'date', label: 'Date', type: 'date', required: true },
        { name: 'category', label: 'Category', type: recordType === 'PPE' ? 'select' : 'text', options: recordType === 'PPE' ? PPE_CATEGORIES : undefined, required: true },
        { name: 'title', label: 'Title / Topic', type: 'text', required: true },
        { name: 'description', label: 'Description / Notes', type: 'textarea' },
        { name: 'severity', label: 'Severity / Risk', type: 'select', options: ['Low', 'Medium', 'High', 'Critical'], defaultValue: 'Low' },
        { name: 'quantity', label: 'Quantity / Attendees', type: 'number' },
        { name: 'reportedBy', label: 'Reported / Conducted By', type: 'text', defaultValue: 'Saravanan P' },
        { name: 'status', label: 'Status', type: 'select', options: ['Open', 'In progress', 'Scheduled', 'Completed', 'Under investigation', 'Closed'], defaultValue: 'Open' },
      ]}
    />
  )
}

export function VariationsPage({ title = 'Variation Orders & Change Requests' }: { title?: string }) {
  return (
    <CrudModulePage
      title={title}
      subtitle="Only approved variations update the project's revised contract value (click ✓ to approve & apply)"
      table={db.variations}
      entityType="VariationOrder"
      refPrefix="VO"
      kpiCards={(rows) => [
        { label: 'Total Variations', value: rows.length },
        { label: 'Approved Value', value: formatINRCompact(sumMoney(rows.filter((r) => r.status === 'Approved').map((r) => r.contractValueImpact))), tone: 'success' },
        { label: 'Pending Approval', value: rows.filter((r) => r.status !== 'Approved' && r.status !== 'Rejected').length, tone: 'warning' },
        { label: 'Net Proposed Impact', value: formatINRCompact(sumMoney(rows.map((r) => r.contractValueImpact))), tone: 'accent' },
      ]}
      columns={[
        { key: 'referenceNumber', header: 'VO #', type: 'mono' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'variationType', header: 'Type' },
        { key: 'description', header: 'Description' },
        { key: 'costImpact', header: 'Cost Impact', type: 'currency' },
        { key: 'contractValueImpact', header: 'Contract Impact', type: 'currency' },
        { key: 'scheduleImpactDays', header: 'Days', type: 'number' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      extraRowActions={(row) =>
        !row.appliedToProject && row.status !== 'Rejected' ? (
          <button
            type="button"
            title="Approve & apply to project contract value"
            onClick={async () => {
              const res = await approveVariationOrder(row.id)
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
        { name: 'clientId', label: 'Client', type: 'client', required: true },
        { name: 'variationType', label: 'Variation Type', type: 'select', options: ['Additional work', 'Omitted work', 'Quantity increase', 'Quantity decrease', 'Specification change', 'Design change', 'Client-requested change', 'Site condition change'], required: true },
        { name: 'description', label: 'Description', type: 'textarea', required: true },
        { name: 'reason', label: 'Reason', type: 'text' },
        { name: 'requestedDate', label: 'Requested Date', type: 'date', required: true },
        { name: 'costImpact', label: 'Estimated Cost Impact (₹)', type: 'number', required: true },
        { name: 'contractValueImpact', label: 'Contract Value Impact (₹)', type: 'number', required: true },
        { name: 'scheduleImpactDays', label: 'Schedule Impact (Days)', type: 'number' },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Submitted', 'Under review', 'Client approval pending', 'Approved', 'Rejected', 'Implemented', 'Closed'], defaultValue: 'Submitted' },
      ]}
    />
  )
}

export function ExtensionOfTimePage() {
  return (
    <CrudModulePage
      title="Extension of Time (EOT) Register"
      subtitle="Track delay events, requested extensions, and approved schedule adjustments"
      table={db.extensions}
      entityType="EOT"
      refPrefix="EOT"
      columns={[
        { key: 'referenceNumber', header: 'EOT #', type: 'mono' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'delayEvent', header: 'Delay Event' },
        { key: 'delayStart', header: 'Start', type: 'date' },
        { key: 'delayEnd', header: 'End', type: 'date' },
        { key: 'requestedDays', header: 'Req. Days', type: 'number' },
        { key: 'approvedDays', header: 'App. Days', type: 'number' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'delayEvent', label: 'Delay Event', type: 'text', required: true },
        { name: 'delayStart', label: 'Delay Start', type: 'date', required: true },
        { name: 'delayEnd', label: 'Delay End', type: 'date', required: true },
        { name: 'requestedDays', label: 'Requested Days', type: 'number', required: true },
        { name: 'approvedDays', label: 'Approved Days', type: 'number' },
        { name: 'responsibleParty', label: 'Responsible Party', type: 'text' },
        { name: 'reason', label: 'Justification', type: 'textarea' },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Submitted', 'Under review', 'Approved', 'Partially approved', 'Rejected'], defaultValue: 'Submitted' },
      ]}
    />
  )
}

export function ClaimsPage() {
  return (
    <CrudModulePage
      title="Claims Register"
      subtitle="Requested claim amounts are not recognized as revenue until formally approved"
      table={db.claims}
      entityType="Claim"
      refPrefix="CLM"
      columns={[
        { key: 'referenceNumber', header: 'Claim #', type: 'mono' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'claimType', header: 'Claim Type' },
        { key: 'description', header: 'Description' },
        { key: 'claimAmount', header: 'Claimed', type: 'currency' },
        { key: 'approvedAmount', header: 'Approved', type: 'currency' },
        { key: 'submittedDate', header: 'Submitted', type: 'date' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'claimType', label: 'Claim Type', type: 'select', options: ['Additional work', 'Delay-related claim', 'Material price escalation', 'Disruption', 'Contractual claim', 'Other'], required: true },
        { name: 'description', label: 'Description', type: 'textarea', required: true },
        { name: 'claimAmount', label: 'Claim Amount (₹)', type: 'number', required: true },
        { name: 'approvedAmount', label: 'Approved Amount (₹)', type: 'number' },
        { name: 'submittedDate', label: 'Submitted Date', type: 'date', required: true },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Submitted', 'Under review', 'Partially approved', 'Approved', 'Rejected', 'Settled'], defaultValue: 'Submitted' },
      ]}
    />
  )
}
