import Dexie, { type Table } from 'dexie'
import { BRANDING } from '@/config/branding'
import type {
  ActivityLog,
  AdvanceRecord,
  AttendanceRecord,
  BOQItem,
  Branch,
  BudgetLine,
  BusinessProfile,
  ClaimRecord,
  Client,
  ClientActivityItem,
  ClientInvoice,
  ConstructionSite,
  Contract,
  Contractor,
  ContractorBill,
  DailyProgressReport,
  DocumentRecord,
  DrawingRevision,
  Employee,
  Enquiry,
  Equipment,
  EquipmentUsageLog,
  Estimate,
  Expense,
  ExtensionOfTime,
  FuelLog,
  GoodsReceipt,
  HandoverRecord,
  LabourGroup,
  LabourWorker,
  MaintenanceRecord,
  Material,
  MaterialIssue,
  MaterialTest,
  MeasurementRecord,
  Milestone,
  NonConformanceReport,
  NotificationItem,
  NumberSequence,
  PaymentRecord,
  PayrollRecord,
  Project,
  PurchaseOrder,
  PurchaseRequisition,
  QualityInspection,
  Quotation,
  RateAnalysis,
  RetentionRecord,
  RFI,
  RFQ,
  RunningAccountBill,
  SafetyRecord,
  ScheduleActivity,
  SiteDiary,
  SiteInstruction,
  SiteIssue,
  SitePhotograph,
  SnagItem,
  StockAdjustment,
  StockTransaction,
  StockTransfer,
  Supplier,
  SupplierBill,
  SupplierQuotation,
  TaskItem,
  Tender,
  VariationOrder,
  WarrantyRecord,
  WBSNode,
  WorkOrder,
} from '@/types/erp'

export class LeoErpDatabase extends Dexie {
  businessProfile!: Table<BusinessProfile, string>
  branches!: Table<Branch, string>
  sequences!: Table<NumberSequence, string>
  clients!: Table<Client, string>
  clientActivities!: Table<ClientActivityItem, string>
  projects!: Table<Project, string>
  sites!: Table<ConstructionSite, string>
  enquiries!: Table<Enquiry, string>
  tenders!: Table<Tender, string>
  estimates!: Table<Estimate, string>
  rateAnalysis!: Table<RateAnalysis, string>
  boqItems!: Table<BOQItem, string>
  quotations!: Table<Quotation, string>
  contracts!: Table<Contract, string>
  wbsNodes!: Table<WBSNode, string>
  scheduleActivities!: Table<ScheduleActivity, string>
  milestones!: Table<Milestone, string>
  dailyProgress!: Table<DailyProgressReport, string>
  measurements!: Table<MeasurementRecord, string>
  siteDiaries!: Table<SiteDiary, string>
  siteInstructions!: Table<SiteInstruction, string>
  siteIssues!: Table<SiteIssue, string>
  rfis!: Table<RFI, string>
  sitePhotos!: Table<SitePhotograph, string>
  materials!: Table<Material, string>
  suppliers!: Table<Supplier, string>
  requisitions!: Table<PurchaseRequisition, string>
  rfqs!: Table<RFQ, string>
  supplierQuotations!: Table<SupplierQuotation, string>
  purchaseOrders!: Table<PurchaseOrder, string>
  goodsReceipts!: Table<GoodsReceipt, string>
  stockTransactions!: Table<StockTransaction, string>
  materialIssues!: Table<MaterialIssue, string>
  stockTransfers!: Table<StockTransfer, string>
  stockAdjustments!: Table<StockAdjustment, string>
  employees!: Table<Employee, string>
  labourWorkers!: Table<LabourWorker, string>
  labourGroups!: Table<LabourGroup, string>
  attendance!: Table<AttendanceRecord, string>
  payroll!: Table<PayrollRecord, string>
  contractors!: Table<Contractor, string>
  workOrders!: Table<WorkOrder, string>
  contractorBills!: Table<ContractorBill, string>
  equipment!: Table<Equipment, string>
  equipmentUsage!: Table<EquipmentUsageLog, string>
  fuelLogs!: Table<FuelLog, string>
  maintenance!: Table<MaintenanceRecord, string>
  budgets!: Table<BudgetLine, string>
  raBills!: Table<RunningAccountBill, string>
  invoices!: Table<ClientInvoice, string>
  supplierBills!: Table<SupplierBill, string>
  payments!: Table<PaymentRecord, string>
  expenses!: Table<Expense, string>
  advances!: Table<AdvanceRecord, string>
  retentions!: Table<RetentionRecord, string>
  variations!: Table<VariationOrder, string>
  extensions!: Table<ExtensionOfTime, string>
  claims!: Table<ClaimRecord, string>
  qualityInspections!: Table<QualityInspection, string>
  materialTests!: Table<MaterialTest, string>
  ncrs!: Table<NonConformanceReport, string>
  snags!: Table<SnagItem, string>
  safetyRecords!: Table<SafetyRecord, string>
  documents!: Table<DocumentRecord, string>
  drawings!: Table<DrawingRevision, string>
  tasks!: Table<TaskItem, string>
  handovers!: Table<HandoverRecord, string>
  warranties!: Table<WarrantyRecord, string>
  notifications!: Table<NotificationItem, string>
  activityLogs!: Table<ActivityLog, string>

  constructor(name: string = BRANDING.dbName) {
    super(name)
    this.version(1).stores({
      businessProfile: 'id',
      branches: 'id, code, status',
      sequences: 'prefix',
      clients: 'id, referenceNumber, city, status, clientType',
      clientActivities: 'id, clientId, itemType, date, status',
      projects: 'id, referenceNumber, clientId, branchId, status, scheduleStatus',
      sites: 'id, referenceNumber, projectId, status',
      enquiries: 'id, referenceNumber, clientId, status, followUpDate',
      tenders: 'id, referenceNumber, status, submissionDeadline',
      estimates: 'id, referenceNumber, clientId, projectId, status',
      rateAnalysis: 'id, referenceNumber, category',
      boqItems: 'id, referenceNumber, projectId, section, status',
      quotations: 'id, referenceNumber, clientId, projectId, status',
      contracts: 'id, referenceNumber, projectId, clientId, status',
      wbsNodes: 'id, projectId, parentId, code, status',
      scheduleActivities: 'id, referenceNumber, projectId, wbsId, status, plannedStart',
      milestones: 'id, referenceNumber, projectId, plannedDate, status',
      dailyProgress: 'id, referenceNumber, projectId, siteId, reportDate, status',
      measurements: 'id, referenceNumber, projectId, boqItemId, measurementDate, status',
      siteDiaries: 'id, projectId, siteId, date',
      siteInstructions: 'id, referenceNumber, projectId, status, dueDate',
      siteIssues: 'id, referenceNumber, projectId, status, priority',
      rfis: 'id, referenceNumber, projectId, status, dueDate',
      sitePhotos: 'id, projectId, siteId, photoDate, category',
      materials: 'id, referenceNumber, category, status',
      suppliers: 'id, referenceNumber, category, city, status',
      requisitions: 'id, referenceNumber, projectId, status, requestDate',
      rfqs: 'id, referenceNumber, projectId, status',
      supplierQuotations: 'id, referenceNumber, rfqId, supplierId, projectId, status',
      purchaseOrders: 'id, referenceNumber, supplierId, projectId, status, orderDate',
      goodsReceipts: 'id, referenceNumber, poId, supplierId, projectId, siteId, status',
      stockTransactions: 'id, referenceNumber, materialId, projectId, siteId, txnType, txnDate',
      materialIssues: 'id, referenceNumber, projectId, siteId, materialId, status',
      stockTransfers: 'id, referenceNumber, materialId, fromProjectId, toProjectId, status',
      stockAdjustments: 'id, referenceNumber, projectId, siteId, materialId, status',
      employees: 'id, referenceNumber, designation, department, branchId, status',
      labourWorkers: 'id, referenceNumber, category, contractorId, projectId, status',
      labourGroups: 'id, name, contractorId, projectId, status',
      attendance: 'id, personType, personId, projectId, siteId, date, approvalStatus',
      payroll: 'id, referenceNumber, personType, personId, period, status',
      contractors: 'id, referenceNumber, tradeCategory, status',
      workOrders: 'id, referenceNumber, contractorId, projectId, status',
      contractorBills: 'id, referenceNumber, contractorId, workOrderId, projectId, status',
      equipment: 'id, referenceNumber, category, ownershipType, projectId, status',
      equipmentUsage: 'id, equipmentId, projectId, date',
      fuelLogs: 'id, equipmentId, projectId, date',
      maintenance: 'id, referenceNumber, equipmentId, status, nextMaintenanceDate',
      budgets: 'id, referenceNumber, projectId, category, status',
      raBills: 'id, referenceNumber, projectId, clientId, status, billDate',
      invoices: 'id, referenceNumber, clientId, projectId, raBillId, status, dueDate',
      supplierBills: 'id, referenceNumber, supplierInvoiceRef, supplierId, poId, projectId, status',
      payments: 'id, referenceNumber, direction, partyType, projectId, linkedDocId, paymentDate, status',
      expenses: 'id, referenceNumber, projectId, category, expenseDate, status',
      advances: 'id, referenceNumber, advanceType, projectId, status',
      retentions: 'id, referenceNumber, retentionType, projectId, status',
      variations: 'id, referenceNumber, projectId, clientId, status',
      extensions: 'id, referenceNumber, projectId, status',
      claims: 'id, referenceNumber, projectId, status',
      qualityInspections: 'id, referenceNumber, projectId, inspectionType, status',
      materialTests: 'id, referenceNumber, projectId, testType, result',
      ncrs: 'id, referenceNumber, projectId, severity, status',
      snags: 'id, referenceNumber, projectId, priority, status',
      safetyRecords: 'id, referenceNumber, recordType, projectId, date, status',
      documents: 'id, referenceNumber, projectId, category, status, expiryDate',
      drawings: 'id, referenceNumber, drawingNumber, projectId, discipline, isCurrent, status',
      tasks: 'id, referenceNumber, projectId, assignedTo, dueDate, priority, status',
      handovers: 'id, referenceNumber, projectId, clientId, status',
      warranties: 'id, referenceNumber, projectId, clientId, recordType, expiryDate, status',
      notifications: 'id, category, priority, read, eventKey',
      activityLogs: 'id, entityType, entityId, projectId, timestamp',
    })
  }
}

export const db = new LeoErpDatabase()
