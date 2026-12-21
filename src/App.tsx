import { Component, useEffect, useState, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { Toaster } from 'sonner'
import { ensureSeeded } from '@/database/seed/seedData'
import { BRANDING } from '@/config/branding'
import { AppShell } from '@/components/layout/AppShell'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { WorkspacePage } from '@/features/workspace/WorkspacePage'
import { ActivityPage } from '@/features/activity/ActivityPage'
import { ProjectsPage } from '@/features/projects/ProjectsPage'
import { ProjectDetailPage } from '@/features/projects/ProjectDetailPage'
import { ClientsPage } from '@/features/clients/ClientsPage'
import { SitesPage } from '@/features/sites/SitesPage'
import {
  BOQPage,
  ContractsPage,
  EnquiriesPage,
  EstimatesPage,
  QuotationsPage,
  RateAnalysisPage,
  TendersPage,
} from '@/features/estimation/EstimationPages'
import { GanttChartPage } from '@/features/planning/GanttChartPage'
import { CalendarPage, MilestonesPage, SchedulePage, WBSPage } from '@/features/planning/PlanningPages'
import {
  DailyProgressPage,
  MeasurementsPage,
  RFIPage,
  SiteDiaryPage,
  SiteInstructionsPage,
  SiteIssuesPage,
  SitePhotosPage,
} from '@/features/operations/SiteOpsPages'
import {
  GoodsReceiptsPage,
  MaterialIssuesPage,
  MaterialsMasterPage,
  PurchaseOrdersPage,
  RequisitionsPage,
  RFQPage,
  SiteInventoryPage,
  StockAdjustmentsPage,
  StockTransfersPage,
  SupplierQuotationsPage,
  SuppliersPage,
} from '@/features/procurement/ProcurementInventoryPages'
import { AttendancePage, EmployeesPage, LabourGroupsPage, LabourPage, PayrollPage } from '@/features/workforce/WorkforcePages'
import {
  ContractorBillsPage,
  ContractorsPage,
  EquipmentMasterPage,
  EquipmentUsagePage,
  FuelLogsPage,
  MaintenancePage,
  WorkOrdersPage,
} from '@/features/contractors/ContractorsEquipmentPages'
import { CostControlEVMPage, FinanceOverviewPage } from '@/features/finance/FinanceOverviewPage'
import {
  AdvancesPage,
  BudgetsPage,
  ClientInvoicesPage,
  ExpensesPage,
  PaymentsPage,
  RABillsPage,
  RetentionPage,
  SupplierBillsPage,
} from '@/features/finance/FinancePages'
import {
  ClaimsPage,
  ExtensionOfTimePage,
  MaterialTestsPage,
  NCRPage,
  QualityInspectionsPage,
  SafetyPage,
  SnagsPage,
  VariationsPage,
} from '@/features/governance/QualitySafetyChangesPages'
import {
  DocumentsPage,
  DrawingsPage,
  HandoverPage,
  NotificationsPage,
  TasksPage,
  WarrantyPage,
} from '@/features/governance/DocsTasksHandoverPages'
import { ReportsPage } from '@/features/reports/ReportsPage'
import { SettingsPage } from '@/features/settings/SettingsPage'

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; message: string }> {
  constructor(props: { children: ReactNode }) {
    super(props)
    this.state = { hasError: false, message: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="h-screen flex items-center justify-center p-6 bg-app text-primary-ink">
          <div className="erp-card p-6 max-w-md text-center space-y-3">
            <h2 className="text-base font-bold">Application Error</h2>
            <p className="text-xs text-muted-ink">{this.state.message}</p>
            <button type="button" onClick={() => window.location.reload()} className="erp-btn-primary">
              Reload ERP
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <div className="erp-card p-10 text-center max-w-md mx-auto mt-12 space-y-3">
      <div className="text-3xl font-extrabold text-[#F59E0B]">404</div>
      <div className="text-sm font-bold text-primary-ink">Route Not Found</div>
      <p className="text-xs text-muted-ink">The requested construction ERP page does not exist.</p>
      <button type="button" onClick={() => navigate('/dashboard')} className="erp-btn-primary">
        Return to Dashboard
      </button>
    </div>
  )
}

function LoadingSplash() {
  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#172B42] text-white gap-4">
      <img
        src={BRANDING.logoUrl}
        alt={BRANDING.companyName}
        className="h-16 w-16 rounded-lg object-contain bg-white p-1.5 shadow-lg"
      />
      <div className="text-center">
        <div className="text-lg font-bold tracking-tight">{BRANDING.productName}</div>
        <div className="text-xs text-slate-300 mt-1">{BRANDING.productTagline}</div>
      </div>
      <div className="w-48 h-1 rounded-full bg-white/15 overflow-hidden">
        <div className="h-full w-2/3 bg-[#F59E0B] animate-pulse rounded-full" />
      </div>
      <div className="text-[11px] text-slate-400">Initializing local construction database…</div>
    </div>
  )
}

export default function App() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let mounted = true
    ensureSeeded()
      .catch((err) => console.error('Seed error:', err))
      .finally(() => {
        if (mounted) setReady(true)
      })
    return () => {
      mounted = false
    }
  }, [])

  if (!ready) return <LoadingSplash />

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Toaster position="top-right" richColors closeButton />
        <AppShell>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/workspace" element={<WorkspacePage />} />
            <Route path="/activity" element={<ActivityPage />} />

            {/* Projects & Sites */}
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/completed" element={<ProjectsPage completedOnly />} />
            <Route path="/projects/:id/*" element={<ProjectDetailPage />} />
            <Route path="/sites" element={<SitesPage />} />
            <Route path="/sites/:id" element={<SitesPage />} />

            {/* Clients */}
            <Route path="/clients" element={<ClientsPage />} />
            <Route path="/clients/:id/*" element={<ClientsPage />} />

            {/* Estimation & Tendering */}
            <Route path="/enquiries" element={<EnquiriesPage />} />
            <Route path="/tenders" element={<TendersPage />} />
            <Route path="/estimates" element={<EstimatesPage />} />
            <Route path="/estimates/:id" element={<EstimatesPage />} />
            <Route path="/rate-analysis" element={<RateAnalysisPage />} />
            <Route path="/boq" element={<BOQPage />} />
            <Route path="/boq/:id" element={<BOQPage />} />
            <Route path="/quotations" element={<QuotationsPage />} />
            <Route path="/quotations/:id" element={<QuotationsPage />} />
            <Route path="/contracts" element={<ContractsPage />} />
            <Route path="/contracts/:id" element={<ContractsPage />} />

            {/* Planning & Scheduling */}
            <Route path="/planning/wbs" element={<WBSPage />} />
            <Route path="/planning/schedule" element={<SchedulePage />} />
            <Route path="/planning/gantt" element={<GanttChartPage />} />
            <Route path="/planning/milestones" element={<MilestonesPage />} />
            <Route path="/planning/calendar" element={<CalendarPage />} />

            {/* Site Operations */}
            <Route path="/site-operations/daily-progress" element={<DailyProgressPage />} />
            <Route path="/site-operations/daily-progress/:id" element={<DailyProgressPage />} />
            <Route path="/site-operations/measurements" element={<MeasurementsPage />} />
            <Route path="/site-operations/site-diary" element={<SiteDiaryPage />} />
            <Route path="/site-operations/instructions" element={<SiteInstructionsPage />} />
            <Route path="/site-operations/issues" element={<SiteIssuesPage />} />
            <Route path="/site-operations/rfi" element={<RFIPage />} />
            <Route path="/site-operations/photos" element={<SitePhotosPage />} />

            {/* Procurement */}
            <Route path="/procurement/requisitions" element={<RequisitionsPage />} />
            <Route path="/procurement/rfq" element={<RFQPage />} />
            <Route path="/procurement/quotations" element={<SupplierQuotationsPage title="Supplier Quotations" />} />
            <Route path="/procurement/comparison" element={<SupplierQuotationsPage title="Quotation Comparison Matrix" />} />
            <Route path="/procurement/purchase-orders" element={<PurchaseOrdersPage />} />
            <Route path="/procurement/purchase-orders/:id" element={<PurchaseOrdersPage />} />
            <Route path="/procurement/goods-receipts" element={<GoodsReceiptsPage />} />
            <Route path="/procurement/purchase-returns" element={<GoodsReceiptsPage />} />
            <Route path="/procurement/suppliers" element={<SuppliersPage />} />
            <Route path="/procurement/suppliers/:id" element={<SuppliersPage />} />

            {/* Materials & Inventory */}
            <Route path="/materials" element={<MaterialsMasterPage />} />
            <Route path="/materials/:id" element={<MaterialsMasterPage />} />
            <Route path="/inventory" element={<SiteInventoryPage />} />
            <Route path="/inventory/receipts" element={<GoodsReceiptsPage />} />
            <Route path="/inventory/issues" element={<MaterialIssuesPage title="Material Issues" />} />
            <Route path="/inventory/returns" element={<MaterialIssuesPage title="Material Returns" />} />
            <Route path="/inventory/consumption" element={<MaterialIssuesPage title="Material Consumption Tracking" />} />
            <Route path="/inventory/transfers" element={<StockTransfersPage />} />
            <Route path="/inventory/adjustments" element={<StockAdjustmentsPage />} />
            <Route path="/inventory/low-stock" element={<SiteInventoryPage lowStockOnly />} />

            {/* Workforce */}
            <Route path="/workforce/employees" element={<EmployeesPage />} />
            <Route path="/workforce/employees/:id" element={<EmployeesPage />} />
            <Route path="/workforce/labour" element={<LabourPage />} />
            <Route path="/workforce/labour-groups" element={<LabourGroupsPage />} />
            <Route path="/workforce/attendance" element={<AttendancePage />} />
            <Route path="/workforce/timesheets" element={<AttendancePage title="Timesheets" />} />
            <Route path="/workforce/overtime" element={<AttendancePage overtimeOnly />} />
            <Route path="/workforce/wages" element={<PayrollPage personType="Labour" />} />
            <Route path="/workforce/payroll" element={<PayrollPage personType="Employee" />} />

            {/* Contractors */}
            <Route path="/contractors" element={<ContractorsPage />} />
            <Route path="/contractors/:id" element={<ContractorsPage />} />
            <Route path="/contractors/work-orders" element={<WorkOrdersPage />} />
            <Route path="/contractors/progress" element={<WorkOrdersPage title="Contractor Progress Tracking" />} />
            <Route path="/contractors/bills" element={<ContractorBillsPage />} />
            <Route path="/contractors/payments" element={<PaymentsPage direction="OUTFLOW" partyType="Contractor" title="Contractor Payments" />} />
            <Route path="/contractors/retention" element={<RetentionPage typeFilter="Contractor retention payable" />} />

            {/* Equipment */}
            <Route path="/equipment" element={<EquipmentMasterPage />} />
            <Route path="/equipment/:id" element={<EquipmentMasterPage />} />
            <Route path="/equipment/allocation" element={<EquipmentMasterPage title="Equipment Allocation" />} />
            <Route path="/equipment/usage" element={<EquipmentUsagePage />} />
            <Route path="/equipment/rentals" element={<EquipmentMasterPage rentalsOnly />} />
            <Route path="/equipment/fuel" element={<FuelLogsPage />} />
            <Route path="/equipment/maintenance" element={<MaintenancePage />} />
            <Route path="/equipment/inspections" element={<MaintenancePage title="Equipment Inspections" />} />

            {/* Finance */}
            <Route path="/finance" element={<FinanceOverviewPage />} />
            <Route path="/finance/budgets" element={<BudgetsPage />} />
            <Route path="/finance/cost-control" element={<CostControlEVMPage />} />
            <Route path="/finance/ra-bills" element={<RABillsPage />} />
            <Route path="/finance/ra-bills/:id" element={<RABillsPage />} />
            <Route path="/finance/invoices" element={<ClientInvoicesPage />} />
            <Route path="/finance/invoices/:id" element={<ClientInvoicesPage />} />
            <Route path="/finance/collections" element={<PaymentsPage direction="INFLOW" partyType="Client" title="Client Payment Collections" />} />
            <Route path="/finance/receivables" element={<ClientInvoicesPage receivablesOnly />} />
            <Route path="/finance/supplier-bills" element={<SupplierBillsPage />} />
            <Route path="/finance/supplier-payments" element={<PaymentsPage direction="OUTFLOW" partyType="Supplier" title="Supplier Payments" />} />
            <Route path="/finance/expenses" element={<ExpensesPage />} />
            <Route path="/finance/advances" element={<AdvancesPage />} />
            <Route path="/finance/retention" element={<RetentionPage />} />
            <Route path="/finance/cash-flow" element={<FinanceOverviewPage />} />
            <Route path="/finance/profitability" element={<FinanceOverviewPage />} />

            {/* Quality */}
            <Route path="/quality" element={<QualityInspectionsPage />} />
            <Route path="/quality/inspections" element={<QualityInspectionsPage />} />
            <Route path="/quality/checklists" element={<QualityInspectionsPage title="Quality Checklists" />} />
            <Route path="/quality/material-tests" element={<MaterialTestsPage />} />
            <Route path="/quality/ncr" element={<NCRPage />} />
            <Route path="/quality/corrective-actions" element={<NCRPage title="Quality Corrective Actions" />} />
            <Route path="/quality/snags" element={<SnagsPage />} />

            {/* Safety */}
            <Route path="/safety" element={<SafetyPage recordType="Inspection" title="Safety Inspections" />} />
            <Route path="/safety/inspections" element={<SafetyPage recordType="Inspection" title="Safety Inspections" />} />
            <Route path="/safety/observations" element={<SafetyPage recordType="Observation" title="Safety Observations" />} />
            <Route path="/safety/incidents" element={<SafetyPage recordType="Incident" title="Safety Incidents (Fictional Demo)" />} />
            <Route path="/safety/toolbox-meetings" element={<SafetyPage recordType="Toolbox" title="Toolbox Meetings" />} />
            <Route path="/safety/inductions" element={<SafetyPage recordType="Induction" title="Safety Inductions" />} />
            <Route path="/safety/ppe" element={<SafetyPage recordType="PPE" title="PPE Issue Records" />} />
            <Route path="/safety/corrective-actions" element={<SafetyPage recordType="Observation" title="Safety Corrective Actions" />} />

            {/* Change Management */}
            <Route path="/changes/variations" element={<VariationsPage />} />
            <Route path="/changes/variations/:id" element={<VariationsPage />} />
            <Route path="/changes/extensions" element={<ExtensionOfTimePage />} />
            <Route path="/changes/claims" element={<ClaimsPage />} />

            {/* Documents & Drawings */}
            <Route path="/documents" element={<DocumentsPage />} />
            <Route path="/documents/drawings" element={<DrawingsPage />} />
            <Route path="/documents/drawings/:id" element={<DrawingsPage />} />
            <Route path="/documents/contracts" element={<DocumentsPage categoryFilter="contract" />} />
            <Route path="/documents/expiry" element={<DocumentsPage expiryOnly />} />

            {/* Tasks, Calendar & Notifications */}
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />

            {/* Handover */}
            <Route path="/handover" element={<HandoverPage />} />
            <Route path="/handover/checklists" element={<HandoverPage title="Completion Checklists" />} />
            <Route path="/handover/snags" element={<SnagsPage title="Pre-Handover Snag Clearance" />} />
            <Route path="/handover/documents" element={<DocumentsPage categoryFilter="handover" />} />
            <Route path="/handover/warranty" element={<WarrantyPage recordType="Warranty" />} />
            <Route path="/handover/defect-liability" element={<WarrantyPage recordType="DLP" />} />

            {/* Reports */}
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/reports/projects" element={<ReportsPage defaultDataset="projects" />} />
            <Route path="/reports/progress" element={<ReportsPage defaultDataset="progress" />} />
            <Route path="/reports/materials" element={<ReportsPage defaultDataset="materials" />} />
            <Route path="/reports/procurement" element={<ReportsPage defaultDataset="procurement" />} />
            <Route path="/reports/labour" element={<ReportsPage defaultDataset="labour" />} />
            <Route path="/reports/contractors" element={<ReportsPage defaultDataset="contractors" />} />
            <Route path="/reports/equipment" element={<ReportsPage defaultDataset="equipment" />} />
            <Route path="/reports/finance" element={<ReportsPage defaultDataset="finance" />} />
            <Route path="/reports/quality" element={<ReportsPage defaultDataset="quality" />} />
            <Route path="/reports/safety" element={<ReportsPage defaultDataset="safety" />} />
            <Route path="/reports/custom" element={<ReportsPage defaultDataset="projects" />} />

            {/* Settings */}
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/settings/:section" element={<SettingsPage />} />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </ErrorBoundary>
  )
}
