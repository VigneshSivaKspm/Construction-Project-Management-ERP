export interface BaseEntity {
  id: string
  referenceNumber?: string
  createdAt: string
  updatedAt: string
  createdBy?: string
  updatedBy?: string
  branchId?: string
  projectId?: string
  siteId?: string
  archivedAt?: string | null
}

export interface BusinessProfile {
  id: string
  name: string
  shortName: string
  tagline: string
  address: string
  city: string
  state: string
  pinCode: string
  phone: string
  email: string
  website: string
  gstin: string
  registrationNumber: string
  authorizedSignatory: string
  invoiceFooter: string
  quotationTerms: string
  poTerms: string
  currency: string
  financialYear: string
  defaultTaxRate: number
  defaultRetentionPct: number
  updatedAt: string
}

export interface Branch extends BaseEntity {
  name: string
  code: string
  city: string
  district: string
  state: string
  address: string
  manager: string
  phone: string
  email: string
  status: 'Active' | 'Inactive'
}

export interface NumberSequence {
  prefix: string
  year?: number
  current: number
}

export interface Client extends BaseEntity {
  referenceNumber: string
  fullName: string
  companyName: string
  clientType: string
  contactPerson: string
  mobile: string
  alternateMobile?: string
  email: string
  billingAddress: string
  siteAddress: string
  city: string
  district: string
  state: string
  pinCode: string
  gstin?: string
  preferredComm?: string
  relationshipManager?: string
  status: 'Prospect' | 'Active' | 'Completed' | 'Inactive' | 'Archived'
  notes?: string
}

export interface ClientActivityItem extends BaseEntity {
  clientId: string
  itemType: 'Requirement' | 'Meeting' | 'Approval'
  title: string
  date: string
  status: 'Open' | 'Pending' | 'Approved' | 'Completed' | 'Rejected'
  owner: string
  notes?: string
}

export interface Project extends BaseEntity {
  referenceNumber: string
  name: string
  clientId: string
  description: string
  projectType: string
  contractType: string
  projectManager: string
  planningEngineer: string
  siteEngineer: string
  siteSupervisor: string
  priority: 'Low' | 'Medium' | 'High' | 'Critical'
  location: string
  city: string
  district: string
  state: string
  pinCode: string
  plotArea: number
  builtUpArea: number
  carpetArea: number
  floors: number
  blocks: number
  contractDate: string
  plannedStartDate: string
  actualStartDate?: string
  plannedCompletionDate: string
  revisedCompletionDate?: string
  actualCompletionDate?: string
  originalContractValue: number
  approvedVariations: number
  revisedContractValue: number
  originalBudget: number
  approvedBudgetRevisions: number
  clientAdvance: number
  retentionPercentage: number
  contingencyAllowance: number
  billingMethod: string
  paymentTerms: string
  plannedProgress: number
  actualProgress: number
  scheduleStatus: 'On schedule' | 'At risk' | 'Delayed' | 'Ahead' | 'Completed'
  status:
    | 'Planning'
    | 'Tendering'
    | 'Approved'
    | 'Mobilization'
    | 'In progress'
    | 'On hold'
    | 'Delayed'
    | 'Substantially completed'
    | 'Completed'
    | 'Handed over'
    | 'Cancelled'
    | 'Archived'
  imageSeed?: string
}

export interface ConstructionSite extends BaseEntity {
  referenceNumber: string
  name: string
  code: string
  projectId: string
  address: string
  workZone: string
  siteEngineer: string
  siteSupervisor: string
  storekeeper: string
  safetyOfficer: string
  workingHours: string
  openingDate: string
  plannedClosureDate: string
  labourCount: number
  currentActivity: string
  progress: number
  status: 'Planned' | 'Active' | 'Temporarily closed' | 'Completed' | 'Archived'
  notes?: string
}

export interface Enquiry extends BaseEntity {
  referenceNumber: string
  clientId: string
  projectDescription: string
  projectType: string
  location: string
  approxArea: number
  estimatedValue: number
  enquiryDate: string
  expectedStartDate: string
  source: string
  assignedEstimator: string
  followUpDate: string
  status:
    | 'New'
    | 'Under discussion'
    | 'Site visit required'
    | 'Estimation in progress'
    | 'Quotation submitted'
    | 'Accepted'
    | 'Rejected'
    | 'On hold'
    | 'Closed'
  notes?: string
}

export interface Tender extends BaseEntity {
  referenceNumber: string
  issuingOrg: string
  projectDescription: string
  tenderType: string
  estimatedValue: number
  openingDate: string
  submissionDeadline: string
  emdReference?: string
  assignedEstimator: string
  submittedBidAmount?: number
  status:
    | 'Identified'
    | 'Under review'
    | 'Preparing bid'
    | 'Submitted'
    | 'Under evaluation'
    | 'Awarded'
    | 'Not awarded'
    | 'Withdrawn'
  notes?: string
}

export interface EstimateLineItem {
  id: string
  itemCode: string
  category: string
  description: string
  quantity: number
  unit: string
  materialRate: number
  labourRate: number
  equipmentRate: number
  subcontractRate: number
}

export interface Estimate extends BaseEntity {
  referenceNumber: string
  clientId: string
  projectId?: string
  title: string
  estimateType: string
  constructionArea: number
  areaUnit: string
  estimateDate: string
  validUntil: string
  revision: number
  lines: EstimateLineItem[]
  overheadPct: number
  contingencyPct: number
  profitMarkupPct: number
  taxPct: number
  directCost: number
  overheadAmount: number
  contingencyAmount: number
  profitAmount: number
  taxAmount: number
  totalEstimate: number
  status: 'Draft' | 'Under review' | 'Approved' | 'Submitted' | 'Accepted' | 'Rejected' | 'Superseded'
  notes?: string
}

export interface RateAnalysisResource {
  id: string
  resourceType: 'Material' | 'Labour' | 'Equipment'
  name: string
  unit: string
  quantity: number
  rate: number
  wastagePct: number
}

export interface RateAnalysis extends BaseEntity {
  referenceNumber: string
  category: string
  description: string
  outputQty: number
  outputUnit: string
  resources: RateAnalysisResource[]
  overheadPct: number
  profitPct: number
  materialCost: number
  labourCost: number
  equipmentCost: number
  wastageAmount: number
  overheadAmount: number
  unitRate: number
  effectiveDate: string
  notes?: string
}

export interface BOQItem extends BaseEntity {
  referenceNumber: string
  projectId: string
  section: string
  wbsCode?: string
  itemCode: string
  description: string
  specification?: string
  unit: string
  originalQty: number
  revisedQty: number
  unitRate: number
  costRate: number
  contractAmount: number
  executedQty: number
  certifiedQty: number
  billedQty: number
  status: 'Draft' | 'Under review' | 'Approved' | 'Revised' | 'Closed'
}

export interface Quotation extends BaseEntity {
  referenceNumber: string
  clientId: string
  projectId?: string
  estimateId?: string
  title: string
  quotationDate: string
  validUntil: string
  baseAmount: number
  discountAmount: number
  taxPct: number
  taxAmount: number
  totalValue: number
  completionDurationDays: number
  paymentTerms: string
  status: 'Draft' | 'Issued' | 'Accepted' | 'Rejected' | 'Expired' | 'Converted' | 'Cancelled'
  notes?: string
}

export interface Contract extends BaseEntity {
  referenceNumber: string
  projectId: string
  clientId: string
  quotationId?: string
  contractType: string
  contractDate: string
  originalValue: number
  startDate: string
  completionDate: string
  advanceTerms: string
  retentionPct: number
  defectLiabilityMonths: number
  paymentTerms: string
  status: 'Draft' | 'Under review' | 'Approved' | 'Active' | 'Completed' | 'Terminated'
  notes?: string
}

export interface WBSNode extends BaseEntity {
  projectId: string
  parentId: string | null
  code: string
  name: string
  description?: string
  responsibleEngineer: string
  plannedStart: string
  plannedFinish: string
  budgetAllocation: number
  progressWeight: number
  progress: number
  status: 'Not started' | 'In progress' | 'Delayed' | 'Completed' | 'On hold'
}

export type DependencyType = 'FS' | 'SS' | 'FF' | 'SF'

export interface ActivityDependency {
  predecessorId: string
  type: DependencyType
  lagDays: number
}

export interface ScheduleActivity extends BaseEntity {
  referenceNumber: string
  projectId: string
  siteId?: string
  wbsId?: string
  wbsCode: string
  name: string
  assignedEngineer: string
  assignedContractor?: string
  plannedStart: string
  plannedFinish: string
  baselineStart: string
  baselineFinish: string
  actualStart?: string
  actualFinish?: string
  durationDays: number
  dependencies: ActivityDependency[]
  progressWeight: number
  plannedProgress: number
  actualProgress: number
  priority: 'Low' | 'Medium' | 'High' | 'Critical'
  isCritical?: boolean
  status:
    | 'Not started'
    | 'Ready'
    | 'In progress'
    | 'Blocked'
    | 'Delayed'
    | 'Completed'
    | 'On hold'
    | 'Cancelled'
  notes?: string
}

export interface Milestone extends BaseEntity {
  referenceNumber: string
  projectId: string
  name: string
  plannedDate: string
  revisedDate?: string
  actualDate?: string
  responsiblePerson: string
  billingPercentage: number
  billingAmount: number
  status: 'Upcoming' | 'In progress' | 'Due' | 'Overdue' | 'Completed' | 'Approved'
  notes?: string
}

export interface DailyProgressReport extends BaseEntity {
  referenceNumber: string
  projectId: string
  siteId: string
  reportDate: string
  engineerName: string
  shift: 'Day' | 'Night' | 'General'
  weather: string
  workingHours: number
  labourCount: number
  activitiesSummary: string
  executedQtySummary: string
  materialsConsumedSummary: string
  equipmentUsedSummary: string
  delays?: string
  safetyObs?: string
  qualityObs?: string
  tomorrowPlan?: string
  progressPct: number
  status: 'Draft' | 'Submitted' | 'Under review' | 'Approved' | 'Returned for correction'
}

export interface MeasurementRecord extends BaseEntity {
  referenceNumber: string
  projectId: string
  siteId?: string
  boqItemId: string
  boqItemCode: string
  boqDescription: string
  measurementDate: string
  location: string
  method: 'Count' | 'Linear' | 'Area' | 'Volume' | 'Weight' | 'Manual'
  nos: number
  length: number
  breadth: number
  height: number
  deductions: number
  netQty: number
  unit: string
  billedQty: number
  recordedBy: string
  certifiedBy?: string
  status: 'Draft' | 'Submitted' | 'Verified' | 'Certified' | 'Rejected' | 'Billed'
  notes?: string
}

export interface SiteDiary extends BaseEntity {
  projectId: string
  siteId?: string
  date: string
  engineerName: string
  weather: string
  activities: string
  visitors?: string
  deliveries?: string
  meetings?: string
  problems?: string
  interruptions?: string
}

export interface SiteInstruction extends BaseEntity {
  referenceNumber: string
  projectId: string
  siteId?: string
  issuedBy: string
  issuedTo: string
  instructionDate: string
  subject: string
  details: string
  priority: 'Low' | 'Medium' | 'High' | 'Critical'
  dueDate: string
  status: 'Issued' | 'Acknowledged' | 'In progress' | 'Completed' | 'Closed' | 'Cancelled'
}

export interface SiteIssue extends BaseEntity {
  referenceNumber: string
  projectId: string
  siteId?: string
  category: string
  title: string
  description: string
  reportedBy: string
  assignedTo: string
  priority: 'Low' | 'Medium' | 'High' | 'Critical'
  raisedDate: string
  dueDate: string
  status: 'Open' | 'In progress' | 'Resolved' | 'Closed'
}

export interface RFI extends BaseEntity {
  referenceNumber: string
  projectId: string
  siteId?: string
  subject: string
  question: string
  relatedDrawing?: string
  raisedBy: string
  assignedTo: string
  raisedDate: string
  dueDate: string
  priority: 'Low' | 'Medium' | 'High' | 'Critical'
  response?: string
  respondedDate?: string
  status: 'Draft' | 'Open' | 'Awaiting response' | 'Responded' | 'Under review' | 'Closed' | 'Overdue'
}

export interface SitePhotograph extends BaseEntity {
  projectId: string
  siteId?: string
  photoDate: string
  category: string
  location: string
  caption: string
  uploadedBy: string
  dataUrl?: string
  accentColor?: string
}

export interface Material extends BaseEntity {
  referenceNumber: string
  name: string
  category: string
  brand?: string
  grade?: string
  specification?: string
  baseUnit: string
  purchaseUnit: string
  conversionFactor: number
  standardRate: number
  minStock: number
  maxStock: number
  reorderLevel: number
  preferredSupplierId?: string
  status: 'Active' | 'Inactive'
}

export interface Supplier extends BaseEntity {
  referenceNumber: string
  name: string
  companyName: string
  category: string
  contactPerson: string
  mobile: string
  email: string
  city: string
  address: string
  gstin?: string
  paymentTerms: string
  creditDays: number
  leadTimeDays: number
  rating: number
  status: 'Active' | 'Inactive' | 'Blocked'
}

export interface RequisitionLine {
  materialId: string
  materialName: string
  unit: string
  requiredQty: number
  availableStock: number
  requestedQty: number
  estimatedRate: number
}

export interface PurchaseRequisition extends BaseEntity {
  referenceNumber: string
  projectId: string
  siteId?: string
  requestedBy: string
  requestDate: string
  requiredDate: string
  priority: 'Low' | 'Medium' | 'High' | 'Critical'
  lines: RequisitionLine[]
  estimatedAmount: number
  status:
    | 'Draft'
    | 'Submitted'
    | 'Under review'
    | 'Approved'
    | 'Partially ordered'
    | 'Fully ordered'
    | 'Rejected'
    | 'Cancelled'
  notes?: string
}

export interface RFQ extends BaseEntity {
  referenceNumber: string
  projectId: string
  requisitionId?: string
  title: string
  supplierIds: string[]
  issueDate: string
  deadlineDate: string
  estimatedValue: number
  status: 'Draft' | 'Issued' | 'Quotes received' | 'Evaluated' | 'Awarded' | 'Closed'
  notes?: string
}

export interface SupplierQuotation extends BaseEntity {
  referenceNumber: string
  rfqId?: string
  supplierId: string
  projectId: string
  materialSummary: string
  quotationDate: string
  validUntil: string
  baseAmount: number
  discountAmount: number
  taxAmount: number
  freightAmount: number
  totalLandedCost: number
  leadTimeDays: number
  paymentTerms: string
  selected?: boolean
  selectionReason?: string
  status: 'Received' | 'Under comparison' | 'Selected' | 'Rejected'
}

export interface PurchaseOrderLine {
  materialId: string
  materialName: string
  unit: string
  orderedQty: number
  receivedQty: number
  unitRate: number
  discountPct: number
  taxPct: number
}

export interface PurchaseOrder extends BaseEntity {
  referenceNumber: string
  supplierId: string
  projectId: string
  siteId?: string
  requisitionId?: string
  orderDate: string
  expectedDeliveryDate: string
  lines: PurchaseOrderLine[]
  subtotal: number
  discountAmount: number
  taxAmount: number
  freightAmount: number
  totalAmount: number
  paymentTerms: string
  paymentStatus: 'Unpaid' | 'Partially paid' | 'Paid'
  status:
    | 'Draft'
    | 'Pending approval'
    | 'Approved'
    | 'Issued'
    | 'Partially received'
    | 'Fully received'
    | 'Closed'
    | 'Cancelled'
  notes?: string
}

export interface GoodsReceiptLine {
  materialId: string
  materialName: string
  unit: string
  orderedQty: number
  receivedQty: number
  acceptedQty: number
  rejectedQty: number
  unitRate: number
  batchNo?: string
}

export interface GoodsReceipt extends BaseEntity {
  referenceNumber: string
  poId: string
  poNumber: string
  supplierId: string
  projectId: string
  siteId: string
  receiptDate: string
  challanNumber: string
  vehicleNumber?: string
  receivedBy: string
  lines: GoodsReceiptLine[]
  totalAcceptedValue: number
  postedToStock: boolean
  status: 'Draft' | 'Pending inspection' | 'Accepted' | 'Partially accepted' | 'Rejected' | 'Posted'
  notes?: string
}

export type StockTxnType =
  | 'OPENING'
  | 'GRN_IN'
  | 'RETURN_IN'
  | 'TRANSFER_IN'
  | 'ISSUE_OUT'
  | 'PURCHASE_RETURN_OUT'
  | 'TRANSFER_OUT'
  | 'ADJUSTMENT_IN'
  | 'ADJUSTMENT_OUT'
  | 'CONSUMPTION_INFO'

export interface StockTransaction extends BaseEntity {
  referenceNumber: string
  materialId: string
  projectId: string
  siteId: string
  txnType: StockTxnType
  txnDate: string
  quantity: number
  unitCost: number
  totalValue: number
  sourceRef?: string
  remarks?: string
}

export interface MaterialIssue extends BaseEntity {
  referenceNumber: string
  projectId: string
  siteId: string
  materialId: string
  materialName: string
  unit: string
  requestedQty: number
  issuedQty: number
  consumedQty: number
  returnedQty: number
  wastageQty: number
  unitCost: number
  issueDate: string
  issuedTo: string
  activityRef?: string
  status: 'Draft' | 'Submitted' | 'Approved' | 'Posted' | 'Reversed'
  notes?: string
}

export interface StockTransfer extends BaseEntity {
  referenceNumber: string
  materialId: string
  materialName: string
  fromProjectId: string
  fromSiteId: string
  toProjectId: string
  toSiteId: string
  quantity: number
  unit: string
  unitCost: number
  transferDate: string
  requestedBy: string
  status: 'Draft' | 'Pending approval' | 'Approved' | 'Dispatched' | 'In transit' | 'Received' | 'Cancelled'
  notes?: string
}

export interface StockAdjustment extends BaseEntity {
  referenceNumber: string
  projectId: string
  siteId: string
  materialId: string
  materialName: string
  systemQty: number
  physicalQty: number
  differenceQty: number
  unitCost: number
  reason: string
  adjustmentDate: string
  approvedBy?: string
  status: 'Draft' | 'Pending approval' | 'Approved' | 'Rejected'
}

export interface Employee extends BaseEntity {
  referenceNumber: string
  fullName: string
  designation: string
  department: string
  employmentType: 'Full-time' | 'Contract' | 'Consultant'
  mobile: string
  email: string
  joiningDate: string
  monthlySalary: number
  status: 'Active' | 'On leave' | 'Temporarily inactive' | 'Resigned' | 'Archived'
}

export interface LabourWorker extends BaseEntity {
  referenceNumber: string
  name: string
  mobile: string
  category: string
  skillLevel: 'Skilled' | 'Semi-skilled' | 'Unskilled'
  contractorId?: string
  labourGroupId?: string
  wageType: 'Daily wage' | 'Hourly wage' | 'Weekly wage' | 'Piece-rate' | 'Monthly wage'
  dailyWage: number
  overtimeRate: number
  safetyInducted: boolean
  status: 'Active' | 'Inactive' | 'Archived'
}

export interface LabourGroup extends BaseEntity {
  name: string
  leaderName: string
  contractorId?: string
  workCategory: string
  memberCount: number
  status: 'Active' | 'Inactive'
}

export interface AttendanceRecord extends BaseEntity {
  personType: 'Employee' | 'Labour'
  personId: string
  personName: string
  projectId: string
  siteId?: string
  date: string
  shift: 'Day' | 'Night'
  checkIn: string
  checkOut: string
  regularHours: number
  overtimeHours: number
  status: 'Present' | 'Absent' | 'Half day' | 'Leave' | 'Holiday' | 'Weekly off'
  approvalStatus: 'Draft' | 'Submitted' | 'Approved' | 'Rejected'
}

export interface PayrollRecord extends BaseEntity {
  referenceNumber: string
  personType: 'Employee' | 'Labour'
  personId: string
  personName: string
  period: string
  payableDays: number
  regularEarnings: number
  overtimeEarnings: number
  allowances: number
  deductions: number
  advanceRecovery: number
  netPayable: number
  paidAmount: number
  status: 'Draft' | 'Calculated' | 'Under review' | 'Approved' | 'Partially paid' | 'Paid' | 'Reversed'
}

export interface Contractor extends BaseEntity {
  referenceNumber: string
  name: string
  companyName: string
  contractorType: string
  tradeCategory: string
  contactPerson: string
  mobile: string
  email: string
  gstin?: string
  paymentTerms: string
  retentionPct: number
  rating: number
  status: 'Active' | 'Inactive' | 'Archived'
}

export interface WorkOrder extends BaseEntity {
  referenceNumber: string
  contractorId: string
  projectId: string
  siteId?: string
  workCategory: string
  description: string
  orderValue: number
  executedValue: number
  certifiedValue: number
  billedValue: number
  retentionPct: number
  startDate: string
  completionDate: string
  status: 'Draft' | 'Pending approval' | 'Approved' | 'Issued' | 'In progress' | 'Completed' | 'Closed' | 'Cancelled'
}

export interface ContractorBill extends BaseEntity {
  referenceNumber: string
  contractorId: string
  workOrderId: string
  projectId: string
  billingPeriod: string
  billDate: string
  previousBilledValue: number
  currentGrossValue: number
  taxAmount: number
  retentionAmount: number
  advanceRecovery: number
  otherDeductions: number
  netPayable: number
  paidAmount: number
  status: 'Draft' | 'Submitted' | 'Under verification' | 'Certified' | 'Approved' | 'Partially paid' | 'Paid' | 'Rejected' | 'Reversed'
}

export interface Equipment extends BaseEntity {
  referenceNumber: string
  name: string
  category: string
  brand: string
  model: string
  serialNumber: string
  ownershipType: 'Owned' | 'Rented'
  rentalRate?: number
  rentalUnit?: string
  operatorName?: string
  meterReading: number
  nextMaintenanceDate: string
  fuelType: string
  status: 'Available' | 'Allocated' | 'Operating' | 'Idle' | 'Under maintenance' | 'Breakdown' | 'Returned' | 'Retired'
}

export interface EquipmentUsageLog extends BaseEntity {
  equipmentId: string
  equipmentName: string
  projectId: string
  siteId?: string
  date: string
  operatorName: string
  openingMeter: number
  closingMeter: number
  operatingHours: number
  idleHours: number
  rentalCost: number
}

export interface FuelLog extends BaseEntity {
  equipmentId: string
  equipmentName: string
  projectId: string
  siteId?: string
  date: string
  fuelType: string
  quantityLitres: number
  unitPrice: number
  totalCost: number
  meterReading: number
}

export interface MaintenanceRecord extends BaseEntity {
  referenceNumber: string
  equipmentId: string
  equipmentName: string
  maintenanceType: string
  scheduledDate: string
  serviceDate?: string
  serviceProvider: string
  description: string
  totalCost: number
  nextMaintenanceDate: string
  status: 'Scheduled' | 'Due' | 'In progress' | 'Completed' | 'Overdue'
}

export interface BudgetLine extends BaseEntity {
  referenceNumber: string
  projectId: string
  costCode: string
  category: string
  wbsCode?: string
  originalBudget: number
  approvedRevisions: number
  revisedBudget: number
  actualCost: number
  openCommitments: number
  status: 'Draft' | 'Under review' | 'Approved' | 'Revised' | 'Closed'
}

export interface RunningAccountBill extends BaseEntity {
  referenceNumber: string
  projectId: string
  clientId: string
  billingPeriod: string
  billDate: string
  previousCertifiedValue: number
  currentWorkValue: number
  cumulativeCertifiedValue: number
  retentionPct: number
  retentionAmount: number
  advanceRecovery: number
  taxPct: number
  taxAmount: number
  netPayable: number
  paidAmount: number
  linkedInvoiceId?: string
  status: 'Draft' | 'Submitted' | 'Under verification' | 'Certified' | 'Approved' | 'Invoiced' | 'Partially paid' | 'Paid' | 'Rejected' | 'Reversed'
}

export interface ClientInvoice extends BaseEntity {
  referenceNumber: string
  clientId: string
  projectId: string
  raBillId?: string
  invoiceType: string
  invoiceDate: string
  dueDate: string
  taxableAmount: number
  taxPct: number
  taxAmount: number
  retentionAmount: number
  advanceAdjustment: number
  totalAmount: number
  paidAmount: number
  status: 'Draft' | 'Issued' | 'Partially paid' | 'Paid' | 'Overdue' | 'Cancelled' | 'Reversed'
  notes?: string
}

export interface SupplierBill extends BaseEntity {
  referenceNumber: string
  supplierInvoiceRef: string
  supplierId: string
  poId?: string
  grnId?: string
  projectId: string
  billDate: string
  dueDate: string
  subtotal: number
  taxAmount: number
  freightAmount: number
  totalAmount: number
  paidAmount: number
  matchStatus: 'Matched' | 'Exception pending' | 'Pending verification'
  status: 'Draft' | 'Pending verification' | 'Matched' | 'Exception pending' | 'Approved' | 'Partially paid' | 'Paid' | 'Reversed'
}

export interface PaymentRecord extends BaseEntity {
  referenceNumber: string
  direction: 'INFLOW' | 'OUTFLOW'
  partyType: 'Client' | 'Supplier' | 'Contractor' | 'Labour' | 'Employee' | 'Other'
  partyId?: string
  partyName: string
  projectId?: string
  linkedDocId?: string
  linkedDocRef?: string
  paymentDate: string
  amount: number
  method: string
  transactionRef?: string
  status: 'Pending verification' | 'Confirmed' | 'Failed' | 'Reversed'
  notes?: string
}

export interface Expense extends BaseEntity {
  referenceNumber: string
  projectId: string
  siteId?: string
  category: string
  costCode?: string
  description: string
  expenseDate: string
  amount: number
  taxAmount: number
  vendor?: string
  paymentMethod: string
  recordedBy: string
  status: 'Draft' | 'Submitted' | 'Approved' | 'Rejected' | 'Paid' | 'Reversed'
}

export interface AdvanceRecord extends BaseEntity {
  referenceNumber: string
  advanceType:
    | 'Client advance received'
    | 'Supplier advance paid'
    | 'Contractor advance paid'
    | 'Labour advance paid'
    | 'Employee advance paid'
    | 'Site petty cash advance'
  partyName: string
  partyId?: string
  projectId?: string
  advanceDate: string
  originalAmount: number
  recoveredAmount: number
  refundedAmount: number
  recoveryTerms?: string
  status: 'Active' | 'Partially recovered' | 'Settled'
}

export interface RetentionRecord extends BaseEntity {
  referenceNumber: string
  retentionType: 'Client retention receivable' | 'Contractor retention payable'
  partyName: string
  projectId: string
  sourceRef: string
  retentionPct: number
  amount: number
  releasedAmount: number
  expectedReleaseDate: string
  status: 'Held' | 'Partially released' | 'Eligible for release' | 'Released' | 'Disputed'
}

export interface VariationOrder extends BaseEntity {
  referenceNumber: string
  projectId: string
  clientId: string
  variationType: string
  description: string
  reason: string
  requestedDate: string
  costImpact: number
  contractValueImpact: number
  scheduleImpactDays: number
  appliedToProject?: boolean
  status: 'Draft' | 'Submitted' | 'Under review' | 'Client approval pending' | 'Approved' | 'Rejected' | 'Implemented' | 'Closed'
}

export interface ExtensionOfTime extends BaseEntity {
  referenceNumber: string
  projectId: string
  delayEvent: string
  delayStart: string
  delayEnd: string
  requestedDays: number
  approvedDays: number
  responsibleParty: string
  reason: string
  status: 'Draft' | 'Submitted' | 'Under review' | 'Approved' | 'Partially approved' | 'Rejected'
}

export interface ClaimRecord extends BaseEntity {
  referenceNumber: string
  projectId: string
  claimType: string
  description: string
  claimAmount: number
  approvedAmount: number
  submittedDate: string
  status: 'Draft' | 'Submitted' | 'Under review' | 'Partially approved' | 'Approved' | 'Rejected' | 'Settled'
}

export interface QualityInspection extends BaseEntity {
  referenceNumber: string
  projectId: string
  siteId?: string
  workActivity: string
  inspectionType: string
  requestedDate: string
  inspectionDate?: string
  inspector: string
  result: 'Pending' | 'Pass' | 'Fail' | 'Conditional'
  status: 'Requested' | 'Scheduled' | 'In progress' | 'Passed' | 'Failed' | 'Reinspection required' | 'Closed'
  observations?: string
}

export interface MaterialTest extends BaseEntity {
  referenceNumber: string
  projectId: string
  materialName: string
  batchRef: string
  testType: string
  sampleDate: string
  testDate: string
  laboratory: string
  acceptanceCriteria: string
  recordedResult: string
  result: 'Pass' | 'Fail' | 'Pending'
  status: 'Pending' | 'Verified' | 'Rejected'
}

export interface NonConformanceReport extends BaseEntity {
  referenceNumber: string
  projectId: string
  siteId?: string
  workActivity: string
  description: string
  severity: 'Low' | 'Medium' | 'High' | 'Critical'
  raisedDate: string
  responsibleParty: string
  correctiveAction: string
  dueDate: string
  status: 'Open' | 'Under investigation' | 'Corrective action assigned' | 'Correction in progress' | 'Verification pending' | 'Closed' | 'Reopened'
}

export interface SnagItem extends BaseEntity {
  referenceNumber: string
  projectId: string
  siteId?: string
  location: string
  description: string
  category: string
  responsibleContractor: string
  priority: 'Low' | 'Medium' | 'High' | 'Critical'
  raisedDate: string
  dueDate: string
  status: 'Open' | 'Assigned' | 'In progress' | 'Rectified' | 'Verification pending' | 'Closed' | 'Reopened'
}

export interface SafetyRecord extends BaseEntity {
  referenceNumber: string
  recordType: 'Inspection' | 'Observation' | 'Incident' | 'Toolbox' | 'Induction' | 'PPE'
  projectId: string
  siteId?: string
  date: string
  category: string
  title: string
  description?: string
  severity?: 'Low' | 'Medium' | 'High' | 'Critical'
  reportedBy: string
  assignedTo?: string
  dueDate?: string
  quantity?: number
  status: 'Open' | 'In progress' | 'Scheduled' | 'Completed' | 'Under investigation' | 'Closed'
}

export interface DocumentRecord extends BaseEntity {
  referenceNumber: string
  title: string
  projectId?: string
  category: string
  revision: string
  uploadDate: string
  uploadedBy: string
  expiryDate?: string
  fileName?: string
  fileSize?: number
  mimeType?: string
  blobData?: Blob
  status: 'Draft' | 'Under review' | 'Approved' | 'Rejected' | 'Superseded' | 'Expired' | 'Archived'
  notes?: string
}

export interface DrawingRevision extends BaseEntity {
  referenceNumber: string
  drawingNumber: string
  title: string
  projectId: string
  discipline: string
  revision: string
  revisionNotes: string
  preparedBy: string
  issueDate: string
  isCurrent: boolean
  status: 'Draft' | 'Issued for review' | 'Approved' | 'Issued for construction' | 'Superseded' | 'As-built'
}

export interface TaskItem extends BaseEntity {
  referenceNumber: string
  title: string
  description?: string
  projectId?: string
  siteId?: string
  assignedTo: string
  startDate: string
  dueDate: string
  priority: 'Low' | 'Medium' | 'High' | 'Critical'
  status: 'Pending' | 'In progress' | 'Blocked' | 'Completed' | 'Overdue' | 'Cancelled'
}

export interface HandoverRecord extends BaseEntity {
  referenceNumber: string
  projectId: string
  clientId: string
  plannedHandoverDate: string
  actualHandoverDate?: string
  responsibleManager: string
  checklistCompleted: number
  checklistTotal: number
  openSnags: number
  warrantyStartDate?: string
  dlpMonths: number
  status: 'Preparing' | 'Inspection pending' | 'Snag clearance pending' | 'Ready for handover' | 'Handed over' | 'Closed'
  notes?: string
}

export interface WarrantyRecord extends BaseEntity {
  referenceNumber: string
  projectId: string
  clientId: string
  item: string
  responsibleParty: string
  startDate: string
  expiryDate: string
  coverage: string
  recordType: 'Warranty' | 'DLP'
  status: 'Active' | 'Expiring soon' | 'Expired' | 'Claimed'
}

export interface NotificationItem extends BaseEntity {
  title: string
  description: string
  category: string
  priority: 'Low' | 'Medium' | 'High' | 'Critical'
  read: boolean
  route?: string
  eventKey?: string
}

export interface ActivityLog extends BaseEntity {
  userName: string
  role: string
  action: string
  entityType: string
  entityId: string
  entityRef: string
  description: string
  timestamp: string
}
