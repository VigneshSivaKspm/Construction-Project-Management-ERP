import { db } from '@/database/db'
import { CrudModulePage } from '@/components/common/CrudModulePage'
import { CONTRACT_TYPES, MEASUREMENT_UNITS, PROJECT_TYPES, TAMIL_NADU_CITIES } from '@/config/constants'
import { formatINR, formatINRCompact, sumMoney } from '@/utils/format'

export function EnquiriesPage() {
  return (
    <CrudModulePage
      title="Construction Enquiries"
      subtitle="Track incoming client enquiries, site visits, and follow-up pipelines"
      table={db.enquiries}
      entityType="Enquiry"
      refPrefix="ENQ"
      kpiCards={(rows) => [
        { label: 'Total Enquiries', value: rows.length },
        { label: 'Pipeline Value', value: formatINRCompact(sumMoney(rows.map((r) => r.estimatedValue))), tone: 'accent' },
        { label: 'Accepted', value: rows.filter((r) => r.status === 'Accepted').length, tone: 'success' },
        { label: 'In Progress', value: rows.filter((r) => r.status === 'Estimation in progress').length, tone: 'info' },
      ]}
      columns={[
        { key: 'referenceNumber', header: 'Enquiry ID', type: 'mono' },
        { key: 'clientId', header: 'Client', type: 'client' },
        { key: 'projectDescription', header: 'Description' },
        { key: 'projectType', header: 'Type' },
        { key: 'location', header: 'Location' },
        { key: 'estimatedValue', header: 'Est. Value', type: 'currency' },
        { key: 'followUpDate', header: 'Follow-up', type: 'date' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'clientId', label: 'Client', type: 'client', required: true },
        { name: 'projectDescription', label: 'Project Description', type: 'text', required: true },
        { name: 'projectType', label: 'Project Type', type: 'select', options: PROJECT_TYPES },
        { name: 'location', label: 'Location', type: 'select', options: TAMIL_NADU_CITIES },
        { name: 'approxArea', label: 'Approx Area (sqft)', type: 'number' },
        { name: 'estimatedValue', label: 'Estimated Value (₹)', type: 'number' },
        { name: 'enquiryDate', label: 'Enquiry Date', type: 'date', required: true },
        { name: 'followUpDate', label: 'Follow-up Date', type: 'date' },
        { name: 'assignedEstimator', label: 'Assigned Estimator', type: 'text', defaultValue: 'Vigneshwaran T' },
        { name: 'status', label: 'Status', type: 'select', options: ['New', 'Under discussion', 'Site visit required', 'Estimation in progress', 'Quotation submitted', 'Accepted', 'Rejected', 'On hold', 'Closed'], defaultValue: 'New' },
      ]}
    />
  )
}

export function TendersPage() {
  return (
    <CrudModulePage
      title="Tender Management"
      subtitle="Monitor bidding opportunities, submission deadlines, and bid evaluations"
      table={db.tenders}
      entityType="Tender"
      refPrefix="TND"
      kpiCards={(rows) => [
        { label: 'Active Tenders', value: rows.length },
        { label: 'Total Tender Value', value: formatINRCompact(sumMoney(rows.map((r) => r.estimatedValue))), tone: 'accent' },
        { label: 'Submitted', value: rows.filter((r) => r.status === 'Submitted').length, tone: 'info' },
        { label: 'Awarded', value: rows.filter((r) => r.status === 'Awarded').length, tone: 'success' },
      ]}
      columns={[
        { key: 'referenceNumber', header: 'Tender Ref', type: 'mono' },
        { key: 'issuingOrg', header: 'Issuing Organization' },
        { key: 'projectDescription', header: 'Description' },
        { key: 'estimatedValue', header: 'Est. Value', type: 'currency' },
        { key: 'submittedBidAmount', header: 'Bid Amount', type: 'currency' },
        { key: 'submissionDeadline', header: 'Deadline', type: 'date' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'issuingOrg', label: 'Issuing Organization', type: 'text', required: true },
        { name: 'projectDescription', label: 'Project Description', type: 'text', required: true },
        { name: 'tenderType', label: 'Tender Type', type: 'select', options: ['Open Tender', 'Limited Tender', 'Single Tender', 'Negotiated'] },
        { name: 'estimatedValue', label: 'Estimated Value (₹)', type: 'number' },
        { name: 'submittedBidAmount', label: 'Submitted Bid (₹)', type: 'number' },
        { name: 'openingDate', label: 'Opening Date', type: 'date' },
        { name: 'submissionDeadline', label: 'Submission Deadline', type: 'date', required: true },
        { name: 'emdReference', label: 'EMD Reference', type: 'text' },
        { name: 'assignedEstimator', label: 'Estimator', type: 'text', defaultValue: 'Vigneshwaran T' },
        { name: 'status', label: 'Status', type: 'select', options: ['Identified', 'Under review', 'Preparing bid', 'Submitted', 'Under evaluation', 'Awarded', 'Not awarded', 'Withdrawn'], defaultValue: 'Identified' },
      ]}
    />
  )
}

export function EstimatesPage() {
  return (
    <CrudModulePage
      title="Construction Cost Estimation"
      subtitle="Detailed cost estimates distinguishing cost markup from profit margin (demo calculations)"
      table={db.estimates}
      entityType="Estimate"
      refPrefix="EST"
      kpiCards={(rows) => [
        { label: 'Estimates', value: rows.length },
        { label: 'Total Direct Cost', value: formatINRCompact(sumMoney(rows.map((r) => r.directCost))), tone: 'info' },
        { label: 'Total Estimated Value', value: formatINRCompact(sumMoney(rows.map((r) => r.totalEstimate))), tone: 'accent' },
        { label: 'Accepted', value: rows.filter((r) => r.status === 'Accepted').length, tone: 'success' },
      ]}
      columns={[
        { key: 'referenceNumber', header: 'Estimate #', type: 'mono' },
        { key: 'title', header: 'Title' },
        { key: 'clientId', header: 'Client', type: 'client' },
        { key: 'estimateType', header: 'Type' },
        { key: 'directCost', header: 'Direct Cost', type: 'currency' },
        { key: 'profitAmount', header: 'Profit', type: 'currency' },
        { key: 'totalEstimate', header: 'Total Estimate', type: 'currency' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'title', label: 'Estimate Title', type: 'text', required: true },
        { name: 'clientId', label: 'Client', type: 'client', required: true },
        { name: 'projectId', label: 'Project', type: 'project' },
        { name: 'estimateType', label: 'Estimate Type', type: 'select', options: ['Preliminary estimate', 'Detailed estimate', 'Square-foot estimate', 'Item-rate estimate', 'Revised estimate'] },
        { name: 'constructionArea', label: 'Construction Area', type: 'number' },
        { name: 'directCost', label: 'Direct Cost (₹)', type: 'number', required: true },
        { name: 'overheadAmount', label: 'Overhead (₹)', type: 'number' },
        { name: 'profitAmount', label: 'Profit Allowance (₹)', type: 'number' },
        { name: 'taxAmount', label: 'Tax Amount (₹)', type: 'number' },
        { name: 'totalEstimate', label: 'Total Estimate (₹)', type: 'number', required: true },
        { name: 'estimateDate', label: 'Estimate Date', type: 'date' },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Under review', 'Approved', 'Submitted', 'Accepted', 'Rejected', 'Superseded'], defaultValue: 'Draft' },
      ]}
    />
  )
}

export function RateAnalysisPage() {
  return (
    <CrudModulePage
      title="Rate Analysis Library"
      subtitle="Reusable demonstration unit-rate breakdowns (material + labour + equipment + wastage + overhead)"
      table={db.rateAnalysis}
      entityType="RateAnalysis"
      refPrefix="RA"
      columns={[
        { key: 'referenceNumber', header: 'Rate Code', type: 'mono' },
        { key: 'category', header: 'Category' },
        { key: 'description', header: 'Work Description' },
        { key: 'outputUnit', header: 'Unit' },
        { key: 'materialCost', header: 'Material', type: 'currency' },
        { key: 'labourCost', header: 'Labour', type: 'currency' },
        { key: 'equipmentCost', header: 'Equipment', type: 'currency' },
        { key: 'unitRate', header: 'Unit Rate', type: 'currency' },
      ]}
      formFields={[
        { name: 'category', label: 'Category', type: 'select', options: ['Earthwork', 'Foundation', 'PCC', 'RCC', 'Reinforcement', 'Brickwork', 'Blockwork', 'Plastering', 'Flooring', 'Painting', 'Plumbing', 'Electrical work', 'Waterproofing'], required: true },
        { name: 'description', label: 'Work Description', type: 'text', required: true },
        { name: 'outputUnit', label: 'Output Unit', type: 'select', options: MEASUREMENT_UNITS, required: true },
        { name: 'materialCost', label: 'Material Cost (₹)', type: 'number' },
        { name: 'labourCost', label: 'Labour Cost (₹)', type: 'number' },
        { name: 'equipmentCost', label: 'Equipment Cost (₹)', type: 'number' },
        { name: 'overheadAmount', label: 'Overhead (₹)', type: 'number' },
        { name: 'unitRate', label: 'Total Unit Rate (₹)', type: 'number', required: true },
        { name: 'effectiveDate', label: 'Effective Date', type: 'date' },
      ]}
    />
  )
}

export function BOQPage() {
  return (
    <CrudModulePage
      title="Bill of Quantities (BOQ)"
      subtitle="Track contract quantities, revised quantities, executed, certified, and billed progress"
      table={db.boqItems}
      entityType="BOQItem"
      refPrefix="BOQ"
      kpiCards={(rows) => [
        { label: 'BOQ Line Items', value: rows.length },
        { label: 'Total Contract Amount', value: formatINRCompact(sumMoney(rows.map((r) => r.contractAmount))), tone: 'accent' },
        { label: 'Approved Items', value: rows.filter((r) => r.status === 'Approved').length, tone: 'success' },
        { label: 'Draft Items', value: rows.filter((r) => r.status === 'Draft').length, tone: 'warning' },
      ]}
      columns={[
        { key: 'itemCode', header: 'Item Code', type: 'mono' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'section', header: 'Section' },
        { key: 'description', header: 'Description' },
        { key: 'unit', header: 'Unit' },
        { key: 'revisedQty', header: 'Rev. Qty', type: 'number' },
        { key: 'unitRate', header: 'Rate', type: 'currency' },
        { key: 'contractAmount', header: 'Amount', type: 'currency' },
        { key: 'executedQty', header: 'Executed', type: 'number' },
        { key: 'certifiedQty', header: 'Certified', type: 'number' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'section', label: 'Work Section', type: 'text', required: true },
        { name: 'itemCode', label: 'Item Code', type: 'text', required: true },
        { name: 'description', label: 'Description', type: 'textarea', required: true },
        { name: 'unit', label: 'Unit', type: 'select', options: MEASUREMENT_UNITS, required: true },
        { name: 'originalQty', label: 'Original Qty', type: 'number', required: true },
        { name: 'revisedQty', label: 'Revised Qty', type: 'number', required: true },
        { name: 'unitRate', label: 'Unit Rate (₹)', type: 'number', required: true },
        { name: 'contractAmount', label: 'Contract Amount (₹)', type: 'number', required: true },
        { name: 'executedQty', label: 'Executed Qty', type: 'number' },
        { name: 'certifiedQty', label: 'Certified Qty', type: 'number' },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Under review', 'Approved', 'Revised', 'Closed'], defaultValue: 'Draft' },
      ]}
    />
  )
}

export function QuotationsPage() {
  return (
    <CrudModulePage
      title="Client Quotations"
      subtitle="Commercial construction proposals linked to estimates and projects"
      table={db.quotations}
      entityType="Quotation"
      refPrefix="QT"
      columns={[
        { key: 'referenceNumber', header: 'Quotation #', type: 'mono' },
        { key: 'title', header: 'Title' },
        { key: 'clientId', header: 'Client', type: 'client' },
        { key: 'quotationDate', header: 'Date', type: 'date' },
        { key: 'validUntil', header: 'Valid Until', type: 'date' },
        { key: 'baseAmount', header: 'Base Amount', type: 'currency' },
        { key: 'taxAmount', header: 'Tax', type: 'currency' },
        { key: 'totalValue', header: 'Total Value', type: 'currency' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'title', label: 'Title', type: 'text', required: true },
        { name: 'clientId', label: 'Client', type: 'client', required: true },
        { name: 'projectId', label: 'Project', type: 'project' },
        { name: 'quotationDate', label: 'Date', type: 'date', required: true },
        { name: 'validUntil', label: 'Valid Until', type: 'date' },
        { name: 'baseAmount', label: 'Base Amount (₹)', type: 'number', required: true },
        { name: 'taxAmount', label: 'Tax Amount (₹)', type: 'number' },
        { name: 'totalValue', label: 'Total Value (₹)', type: 'number', required: true },
        { name: 'paymentTerms', label: 'Payment Terms', type: 'text' },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Issued', 'Accepted', 'Rejected', 'Expired', 'Converted', 'Cancelled'], defaultValue: 'Draft' },
      ]}
    />
  )
}

export function ContractsPage() {
  return (
    <CrudModulePage
      title="Contract Agreements"
      subtitle="Demonstration contract register with retention and defect liability terms"
      table={db.contracts}
      entityType="Contract"
      refPrefix="CTR"
      columns={[
        { key: 'referenceNumber', header: 'Contract #', type: 'mono' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'clientId', header: 'Client', type: 'client' },
        { key: 'contractType', header: 'Type' },
        { key: 'originalValue', header: 'Original Value', type: 'currency' },
        { key: 'retentionPct', header: 'Retention %', type: 'number' },
        { key: 'completionDate', header: 'Completion', type: 'date' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'clientId', label: 'Client', type: 'client', required: true },
        { name: 'contractType', label: 'Contract Type', type: 'select', options: CONTRACT_TYPES, required: true },
        { name: 'contractDate', label: 'Contract Date', type: 'date', required: true },
        { name: 'originalValue', label: 'Contract Value (₹)', type: 'number', required: true },
        { name: 'retentionPct', label: 'Retention %', type: 'number', defaultValue: 5 },
        { name: 'defectLiabilityMonths', label: 'DLP (Months)', type: 'number', defaultValue: 12 },
        { name: 'startDate', label: 'Start Date', type: 'date' },
        { name: 'completionDate', label: 'Completion Date', type: 'date' },
        { name: 'paymentTerms', label: 'Payment Terms', type: 'text' },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Under review', 'Approved', 'Active', 'Completed', 'Terminated'], defaultValue: 'Draft' },
      ]}
    />
  )
}
