import { Banknote } from 'lucide-react'
import { toast } from 'sonner'
import { db } from '@/database/db'
import { CrudModulePage } from '@/components/common/CrudModulePage'
import { EQUIPMENT_CATEGORIES } from '@/config/constants'
import { recordLinkedPayment } from '@/services/business/erpService'
import { formatINRCompact, sumMoney } from '@/utils/format'

export function ContractorsPage({ subcontractorsOnly = false }: { subcontractorsOnly?: boolean }) {
  return (
    <CrudModulePage
      title={subcontractorsOnly ? 'Subcontractors Directory' : 'Contractors & Subcontractors'}
      subtitle="Manage trade contractors, retention terms, and performance ratings"
      table={db.contractors}
      entityType="Contractor"
      refPrefix="CON"
      filterFn={subcontractorsOnly ? (r) => r.contractorType.toLowerCase().includes('sub') : undefined}
      columns={[
        { key: 'referenceNumber', header: 'ID', type: 'mono' },
        { key: 'name', header: 'Contractor Name' },
        { key: 'contractorType', header: 'Type' },
        { key: 'tradeCategory', header: 'Trade' },
        { key: 'contactPerson', header: 'Contact' },
        { key: 'mobile', header: 'Mobile' },
        { key: 'retentionPct', header: 'Retention %', type: 'number' },
        { key: 'rating', header: 'Rating', type: 'number' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'name', label: 'Contractor Name', type: 'text', required: true },
        { name: 'companyName', label: 'Company Name', type: 'text' },
        { name: 'contractorType', label: 'Contractor Type', type: 'select', options: ['Civil contractor', 'Subcontractor', 'Labour contractor', 'Electrical contractor', 'Plumbing contractor', 'Interior contractor'], required: true },
        { name: 'tradeCategory', label: 'Trade Category', type: 'text', required: true },
        { name: 'contactPerson', label: 'Contact Person', type: 'text', required: true },
        { name: 'mobile', label: 'Mobile', type: 'text', required: true },
        { name: 'email', label: 'Email', type: 'text' },
        { name: 'retentionPct', label: 'Retention %', type: 'number', defaultValue: 5 },
        { name: 'paymentTerms', label: 'Payment Terms', type: 'text', defaultValue: 'Monthly RA billing' },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive', 'Archived'], defaultValue: 'Active' },
      ]}
    />
  )
}

export function WorkOrdersPage({ title = 'Contractor Work Orders' }: { title?: string }) {
  return (
    <CrudModulePage
      title={title}
      subtitle="Track awarded value, executed, certified, and billed progress across trade packages"
      table={db.workOrders}
      entityType="WorkOrder"
      refPrefix="WO"
      kpiCards={(rows) => [
        { label: 'Work Orders', value: rows.length },
        { label: 'Total Awarded', value: formatINRCompact(sumMoney(rows.map((r) => r.orderValue))), tone: 'accent' },
        { label: 'Certified Value', value: formatINRCompact(sumMoney(rows.map((r) => r.certifiedValue))), tone: 'info' },
        { label: 'Billed Value', value: formatINRCompact(sumMoney(rows.map((r) => r.billedValue))), tone: 'success' },
      ]}
      columns={[
        { key: 'referenceNumber', header: 'WO #', type: 'mono' },
        { key: 'contractorId', header: 'Contractor', type: 'contractor' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'workCategory', header: 'Category' },
        { key: 'orderValue', header: 'Order Value', type: 'currency' },
        { key: 'certifiedValue', header: 'Certified', type: 'currency' },
        { key: 'billedValue', header: 'Billed', type: 'currency' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'contractorId', label: 'Contractor', type: 'contractor', required: true },
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'workCategory', label: 'Work Category', type: 'text', required: true },
        { name: 'description', label: 'Scope Description', type: 'textarea', required: true },
        { name: 'orderValue', label: 'Order Value (₹)', type: 'number', required: true },
        { name: 'retentionPct', label: 'Retention %', type: 'number', defaultValue: 5 },
        { name: 'startDate', label: 'Start Date', type: 'date' },
        { name: 'completionDate', label: 'Completion Date', type: 'date' },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Pending approval', 'Approved', 'Issued', 'In progress', 'Completed', 'Closed', 'Cancelled'], defaultValue: 'Draft' },
      ]}
    />
  )
}

export function ContractorBillsPage() {
  return (
    <CrudModulePage
      title="Contractor Bills & RA Certification"
      subtitle="Net payable = Current gross + tax - retention - advance recovery - deductions"
      table={db.contractorBills}
      entityType="ContractorBill"
      refPrefix="CB"
      columns={[
        { key: 'referenceNumber', header: 'Bill #', type: 'mono' },
        { key: 'contractorId', header: 'Contractor', type: 'contractor' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'billingPeriod', header: 'Period' },
        { key: 'currentGrossValue', header: 'Gross Work', type: 'currency' },
        { key: 'retentionAmount', header: 'Retention', type: 'currency' },
        { key: 'netPayable', header: 'Net Payable', type: 'currency' },
        { key: 'paidAmount', header: 'Paid', type: 'currency' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      extraRowActions={(row) =>
        row.paidAmount < row.netPayable - 0.01 ? (
          <button
            type="button"
            title="Record full remaining payment"
            onClick={async () => {
              const remaining = Math.max(0, row.netPayable - row.paidAmount)
              const res = await recordLinkedPayment({
                direction: 'OUTFLOW',
                partyType: 'Contractor',
                partyId: row.contractorId,
                partyName: 'Contractor',
                projectId: row.projectId,
                linkedDocId: row.id,
                linkedDocRef: row.referenceNumber,
                amount: remaining,
                method: 'Bank transfer',
              })
              if (res.ok) toast.success(res.message)
              else toast.error(res.message)
            }}
            className="p-1 rounded hover:bg-emerald-100 text-emerald-700 cursor-pointer"
          >
            <Banknote className="h-3.5 w-3.5" />
          </button>
        ) : null
      }
      formFields={[
        { name: 'contractorId', label: 'Contractor', type: 'contractor', required: true },
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'billingPeriod', label: 'Billing Period', type: 'text', required: true },
        { name: 'billDate', label: 'Bill Date', type: 'date', required: true },
        { name: 'currentGrossValue', label: 'Current Gross Value (₹)', type: 'number', required: true },
        { name: 'taxAmount', label: 'Tax Amount (₹)', type: 'number' },
        { name: 'retentionAmount', label: 'Retention Deduction (₹)', type: 'number' },
        { name: 'advanceRecovery', label: 'Advance Recovery (₹)', type: 'number' },
        { name: 'netPayable', label: 'Net Payable (₹)', type: 'number', required: true },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Submitted', 'Under verification', 'Certified', 'Approved', 'Partially paid', 'Paid', 'Rejected', 'Reversed'], defaultValue: 'Submitted' },
      ]}
    />
  )
}

export function EquipmentMasterPage({ rentalsOnly = false, title }: { rentalsOnly?: boolean; title?: string }) {
  return (
    <CrudModulePage
      title={title ?? (rentalsOnly ? 'Rental Equipment Register' : 'Equipment & Machinery Fleet')}
      subtitle="Track owned and rented construction plant, allocations, meter readings, and maintenance dates"
      table={db.equipment}
      entityType="Equipment"
      refPrefix="EQP"
      filterFn={rentalsOnly ? (r) => r.ownershipType === 'Rented' : undefined}
      columns={[
        { key: 'referenceNumber', header: 'ID', type: 'mono' },
        { key: 'name', header: 'Equipment' },
        { key: 'category', header: 'Category' },
        { key: 'ownershipType', header: 'Ownership' },
        { key: 'projectId', header: 'Assigned Project', type: 'project' },
        { key: 'meterReading', header: 'Meter', type: 'number' },
        { key: 'nextMaintenanceDate', header: 'Next Maint.', type: 'date' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'name', label: 'Equipment Name', type: 'text', required: true },
        { name: 'category', label: 'Category', type: 'select', options: EQUIPMENT_CATEGORIES, required: true },
        { name: 'brand', label: 'Brand', type: 'text' },
        { name: 'model', label: 'Model', type: 'text' },
        { name: 'ownershipType', label: 'Ownership', type: 'select', options: ['Owned', 'Rented'], defaultValue: 'Owned' },
        { name: 'projectId', label: 'Assigned Project', type: 'project' },
        { name: 'operatorName', label: 'Operator', type: 'text' },
        { name: 'meterReading', label: 'Meter Reading', type: 'number' },
        { name: 'nextMaintenanceDate', label: 'Next Maintenance', type: 'date' },
        { name: 'status', label: 'Status', type: 'select', options: ['Available', 'Allocated', 'Operating', 'Idle', 'Under maintenance', 'Breakdown', 'Returned', 'Retired'], defaultValue: 'Available' },
      ]}
    />
  )
}

export function EquipmentUsagePage() {
  return (
    <CrudModulePage
      title="Equipment Usage Logs"
      subtitle="Operating hours, idle hours, meter readings, and billable rental cost tracking"
      table={db.equipmentUsage}
      entityType="EquipmentUsage"
      columns={[
        { key: 'date', header: 'Date', type: 'date' },
        { key: 'equipmentName', header: 'Equipment' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'operatorName', header: 'Operator' },
        { key: 'openingMeter', header: 'Open Meter', type: 'number' },
        { key: 'closingMeter', header: 'Close Meter', type: 'number' },
        { key: 'operatingHours', header: 'Op. Hrs', type: 'number' },
        { key: 'rentalCost', header: 'Rental Cost', type: 'currency' },
      ]}
      formFields={[
        { name: 'equipmentName', label: 'Equipment Name', type: 'text', required: true },
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'date', label: 'Date', type: 'date', required: true },
        { name: 'operatorName', label: 'Operator', type: 'text' },
        { name: 'openingMeter', label: 'Opening Meter', type: 'number' },
        { name: 'closingMeter', label: 'Closing Meter', type: 'number' },
        { name: 'operatingHours', label: 'Operating Hours', type: 'number', required: true },
        { name: 'idleHours', label: 'Idle Hours', type: 'number' },
        { name: 'rentalCost', label: 'Rental Cost (₹)', type: 'number' },
      ]}
    />
  )
}

export function FuelLogsPage() {
  return (
    <CrudModulePage
      title="Equipment Fuel Logs"
      subtitle="Diesel and fuel consumption tracking with cost allocation to projects"
      table={db.fuelLogs}
      entityType="FuelLog"
      columns={[
        { key: 'date', header: 'Date', type: 'date' },
        { key: 'equipmentName', header: 'Equipment' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'fuelType', header: 'Fuel' },
        { key: 'quantityLitres', header: 'Qty (L)', type: 'number' },
        { key: 'unitPrice', header: 'Rate/L', type: 'currency' },
        { key: 'totalCost', header: 'Total Cost', type: 'currency' },
      ]}
      formFields={[
        { name: 'equipmentName', label: 'Equipment Name', type: 'text', required: true },
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'date', label: 'Date', type: 'date', required: true },
        { name: 'fuelType', label: 'Fuel Type', type: 'select', options: ['Diesel', 'Petrol', 'Electric'], defaultValue: 'Diesel' },
        { name: 'quantityLitres', label: 'Quantity (Litres)', type: 'number', required: true },
        { name: 'unitPrice', label: 'Unit Price (₹)', type: 'number', required: true },
        { name: 'totalCost', label: 'Total Cost (₹)', type: 'number', required: true },
      ]}
    />
  )
}

export function MaintenancePage({ title = 'Equipment Maintenance & Inspections' }: { title?: string }) {
  return (
    <CrudModulePage
      title={title}
      subtitle="Preventive, scheduled, and corrective maintenance with cost tracking"
      table={db.maintenance}
      entityType="Maintenance"
      refPrefix="MNT"
      columns={[
        { key: 'referenceNumber', header: 'Ref #', type: 'mono' },
        { key: 'equipmentName', header: 'Equipment' },
        { key: 'maintenanceType', header: 'Type' },
        { key: 'scheduledDate', header: 'Scheduled', type: 'date' },
        { key: 'serviceProvider', header: 'Provider' },
        { key: 'totalCost', header: 'Cost', type: 'currency' },
        { key: 'nextMaintenanceDate', header: 'Next Due', type: 'date' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'equipmentName', label: 'Equipment', type: 'text', required: true },
        { name: 'maintenanceType', label: 'Maintenance Type', type: 'select', options: ['Preventive maintenance', 'Scheduled service', 'Corrective maintenance', 'Breakdown repair', 'Inspection'] },
        { name: 'scheduledDate', label: 'Scheduled Date', type: 'date', required: true },
        { name: 'serviceProvider', label: 'Service Provider', type: 'text' },
        { name: 'description', label: 'Work Description', type: 'textarea' },
        { name: 'totalCost', label: 'Total Cost (₹)', type: 'number' },
        { name: 'nextMaintenanceDate', label: 'Next Due Date', type: 'date' },
        { name: 'status', label: 'Status', type: 'select', options: ['Scheduled', 'Due', 'In progress', 'Completed', 'Overdue'], defaultValue: 'Scheduled' },
      ]}
    />
  )
}
