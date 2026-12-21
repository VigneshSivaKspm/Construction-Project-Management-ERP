import { Banknote } from 'lucide-react'
import { toast } from 'sonner'
import { db } from '@/database/db'
import { CrudModulePage } from '@/components/common/CrudModulePage'
import { BUDGET_CATEGORIES, EXPENSE_CATEGORIES, PAYMENT_METHODS } from '@/config/constants'
import { recordLinkedPayment } from '@/services/business/erpService'
import { formatINRCompact, sumMoney } from '@/utils/format'

export function BudgetsPage() {
  return (
    <CrudModulePage
      title="Project Budgets & Revisions"
      subtitle="Cost-code wise approved baseline budgets, revisions, actual recognized cost, and open commitments"
      table={db.budgets}
      entityType="BudgetLine"
      refPrefix="BUD"
      kpiCards={(rows) => [
        { label: 'Budget Lines', value: rows.length },
        { label: 'Revised Budget', value: formatINRCompact(sumMoney(rows.map((r) => r.revisedBudget))), tone: 'info' },
        { label: 'Actual Cost', value: formatINRCompact(sumMoney(rows.map((r) => r.actualCost))), tone: 'accent' },
        { label: 'Open Commitments', value: formatINRCompact(sumMoney(rows.map((r) => r.openCommitments))), tone: 'warning' },
      ]}
      columns={[
        { key: 'referenceNumber', header: 'Ref #', type: 'mono' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'costCode', header: 'Cost Code', type: 'mono' },
        { key: 'category', header: 'Category' },
        { key: 'originalBudget', header: 'Original', type: 'currency' },
        { key: 'revisedBudget', header: 'Revised', type: 'currency' },
        { key: 'actualCost', header: 'Actual Cost', type: 'currency' },
        { key: 'openCommitments', header: 'Committed', type: 'currency' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'costCode', label: 'Cost Code', type: 'text', required: true },
        { name: 'category', label: 'Budget Category', type: 'select', options: BUDGET_CATEGORIES, required: true },
        { name: 'originalBudget', label: 'Original Budget (₹)', type: 'number', required: true },
        { name: 'approvedRevisions', label: 'Approved Revisions (₹)', type: 'number' },
        { name: 'revisedBudget', label: 'Revised Budget (₹)', type: 'number', required: true },
        { name: 'actualCost', label: 'Actual Cost (₹)', type: 'number' },
        { name: 'openCommitments', label: 'Open Commitments (₹)', type: 'number' },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Under review', 'Approved', 'Revised', 'Closed'], defaultValue: 'Draft' },
      ]}
    />
  )
}

export function RABillsPage() {
  return (
    <CrudModulePage
      title="Client Running Account (RA) Bills"
      subtitle="Cumulative certified value minus previously billed work. Linked client invoices are not double-counted as receivables."
      table={db.raBills}
      entityType="RABill"
      refPrefix="RA"
      kpiCards={(rows) => [
        { label: 'RA Bills', value: rows.length },
        { label: 'Current Work Value', value: formatINRCompact(sumMoney(rows.map((r) => r.currentWorkValue))), tone: 'info' },
        { label: 'Total Net Payable', value: formatINRCompact(sumMoney(rows.map((r) => r.netPayable))), tone: 'accent' },
        { label: 'Total Collected', value: formatINRCompact(sumMoney(rows.map((r) => r.paidAmount))), tone: 'success' },
      ]}
      columns={[
        { key: 'referenceNumber', header: 'RA Bill #', type: 'mono' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'billingPeriod', header: 'Period' },
        { key: 'currentWorkValue', header: 'Current Work', type: 'currency' },
        { key: 'retentionAmount', header: 'Retention', type: 'currency' },
        { key: 'advanceRecovery', header: 'Adv. Rec.', type: 'currency' },
        { key: 'netPayable', header: 'Net Payable', type: 'currency' },
        { key: 'paidAmount', header: 'Paid', type: 'currency' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'clientId', label: 'Client', type: 'client', required: true },
        { name: 'billingPeriod', label: 'Billing Period', type: 'text', required: true },
        { name: 'billDate', label: 'Bill Date', type: 'date', required: true },
        { name: 'previousCertifiedValue', label: 'Previous Certified (₹)', type: 'number' },
        { name: 'currentWorkValue', label: 'Current Work Value (₹)', type: 'number', required: true },
        { name: 'cumulativeCertifiedValue', label: 'Cumulative Value (₹)', type: 'number', required: true },
        { name: 'retentionAmount', label: 'Retention (₹)', type: 'number' },
        { name: 'advanceRecovery', label: 'Advance Recovery (₹)', type: 'number' },
        { name: 'taxAmount', label: 'Tax (₹)', type: 'number' },
        { name: 'netPayable', label: 'Net Payable (₹)', type: 'number', required: true },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Submitted', 'Under verification', 'Certified', 'Approved', 'Invoiced', 'Partially paid', 'Paid', 'Rejected', 'Reversed'], defaultValue: 'Draft' },
      ]}
    />
  )
}

export function ClientInvoicesPage({ receivablesOnly = false }: { receivablesOnly?: boolean }) {
  return (
    <CrudModulePage
      title={receivablesOnly ? 'Outstanding Client Receivables' : 'Client Invoices'}
      subtitle="Record client billing and confirmed payment allocations (prevents over-allocation)"
      table={db.invoices}
      entityType="Invoice"
      refPrefix="INV"
      filterFn={receivablesOnly ? (r) => r.totalAmount - r.paidAmount > 0.01 && r.status !== 'Cancelled' : undefined}
      kpiCards={(rows) => [
        { label: 'Invoices', value: rows.length },
        { label: 'Total Billed', value: formatINRCompact(sumMoney(rows.map((r) => r.totalAmount))), tone: 'accent' },
        { label: 'Collected', value: formatINRCompact(sumMoney(rows.map((r) => r.paidAmount))), tone: 'success' },
        { label: 'Outstanding', value: formatINRCompact(sumMoney(rows.map((r) => Math.max(0, r.totalAmount - r.paidAmount)))), tone: 'warning' },
      ]}
      columns={[
        { key: 'referenceNumber', header: 'Invoice #', type: 'mono' },
        { key: 'clientId', header: 'Client', type: 'client' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'invoiceDate', header: 'Date', type: 'date' },
        { key: 'dueDate', header: 'Due Date', type: 'date' },
        { key: 'totalAmount', header: 'Total', type: 'currency' },
        { key: 'paidAmount', header: 'Paid', type: 'currency' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      extraRowActions={(row) =>
        row.paidAmount < row.totalAmount - 0.01 && row.status !== 'Cancelled' ? (
          <button
            type="button"
            title="Record full remaining client collection"
            onClick={async () => {
              const remaining = Math.max(0, row.totalAmount - row.paidAmount)
              const res = await recordLinkedPayment({
                direction: 'INFLOW',
                partyType: 'Client',
                partyId: row.clientId,
                partyName: 'Client Collection',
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
        { name: 'clientId', label: 'Client', type: 'client', required: true },
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'invoiceType', label: 'Invoice Type', type: 'select', options: ['Advance invoice', 'Milestone invoice', 'Running Account invoice', 'Variation invoice', 'Final invoice'], required: true },
        { name: 'invoiceDate', label: 'Invoice Date', type: 'date', required: true },
        { name: 'dueDate', label: 'Due Date', type: 'date', required: true },
        { name: 'taxableAmount', label: 'Taxable Amount (₹)', type: 'number', required: true },
        { name: 'taxAmount', label: 'Tax Amount (₹)', type: 'number' },
        { name: 'totalAmount', label: 'Total Amount (₹)', type: 'number', required: true },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Issued', 'Partially paid', 'Paid', 'Overdue', 'Cancelled', 'Reversed'], defaultValue: 'Issued' },
      ]}
    />
  )
}

export function SupplierBillsPage() {
  return (
    <CrudModulePage
      title="Supplier Bills & Three-Way Matching"
      subtitle="Verify PO ↔ GRN ↔ Supplier Invoice consistency before approving payables"
      table={db.supplierBills}
      entityType="SupplierBill"
      refPrefix="SB"
      columns={[
        { key: 'referenceNumber', header: 'Bill #', type: 'mono' },
        { key: 'supplierInvoiceRef', header: 'Supplier Inv', type: 'mono' },
        { key: 'supplierId', header: 'Supplier', type: 'supplier' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'dueDate', header: 'Due Date', type: 'date' },
        { key: 'totalAmount', header: 'Total', type: 'currency' },
        { key: 'paidAmount', header: 'Paid', type: 'currency' },
        { key: 'matchStatus', header: '3-Way Match', type: 'status' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      extraRowActions={(row) =>
        row.paidAmount < row.totalAmount - 0.01 ? (
          <button
            type="button"
            title="Pay remaining supplier bill balance"
            onClick={async () => {
              const remaining = Math.max(0, row.totalAmount - row.paidAmount)
              const res = await recordLinkedPayment({
                direction: 'OUTFLOW',
                partyType: 'Supplier',
                partyId: row.supplierId,
                partyName: 'Supplier Payment',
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
        { name: 'supplierId', label: 'Supplier', type: 'supplier', required: true },
        { name: 'supplierInvoiceRef', label: 'Supplier Invoice Ref', type: 'text', required: true },
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'billDate', label: 'Bill Date', type: 'date', required: true },
        { name: 'dueDate', label: 'Due Date', type: 'date', required: true },
        { name: 'subtotal', label: 'Subtotal (₹)', type: 'number', required: true },
        { name: 'taxAmount', label: 'Tax (₹)', type: 'number' },
        { name: 'totalAmount', label: 'Total Amount (₹)', type: 'number', required: true },
        { name: 'matchStatus', label: 'Match Status', type: 'select', options: ['Matched', 'Exception pending', 'Pending verification'], defaultValue: 'Pending verification' },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Pending verification', 'Matched', 'Exception pending', 'Approved', 'Partially paid', 'Paid', 'Reversed'], defaultValue: 'Pending verification' },
      ]}
    />
  )
}

export function PaymentsPage({ direction, partyType, title }: { direction?: 'INFLOW' | 'OUTFLOW'; partyType?: string; title?: string }) {
  return (
    <CrudModulePage
      title={title ?? (direction === 'INFLOW' ? 'Payment Collections' : direction === 'OUTFLOW' ? 'Outgoing Payments' : 'All Payment Transactions')}
      subtitle="Confirmed cash inflows and outflows reconciled against invoices and bills"
      table={db.payments}
      entityType="Payment"
      refPrefix={direction === 'INFLOW' ? 'REC' : 'PAY'}
      filterFn={(r) => {
        if (direction && r.direction !== direction) return false
        if (partyType && r.partyType !== partyType) return false
        return true
      }}
      defaultValues={{ direction: direction ?? 'INFLOW', partyType: (partyType as any) ?? 'Client' }}
      columns={[
        { key: 'referenceNumber', header: 'Ref #', type: 'mono' },
        { key: 'direction', header: 'Flow' },
        { key: 'partyType', header: 'Party Type' },
        { key: 'partyName', header: 'Party Name' },
        { key: 'linkedDocRef', header: 'Linked Doc', type: 'mono' },
        { key: 'paymentDate', header: 'Date', type: 'date' },
        { key: 'amount', header: 'Amount', type: 'currency' },
        { key: 'method', header: 'Method' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'direction', label: 'Flow', type: 'select', options: ['INFLOW', 'OUTFLOW'], required: true },
        { name: 'partyType', label: 'Party Type', type: 'select', options: ['Client', 'Supplier', 'Contractor', 'Labour', 'Employee', 'Other'], required: true },
        { name: 'partyName', label: 'Party Name', type: 'text', required: true },
        { name: 'projectId', label: 'Project', type: 'project' },
        { name: 'paymentDate', label: 'Date', type: 'date', required: true },
        { name: 'amount', label: 'Amount (₹)', type: 'number', required: true },
        { name: 'method', label: 'Payment Method', type: 'select', options: PAYMENT_METHODS, required: true },
        { name: 'transactionRef', label: 'Transaction Ref', type: 'text' },
        { name: 'status', label: 'Status', type: 'select', options: ['Pending verification', 'Confirmed', 'Failed', 'Reversed'], defaultValue: 'Confirmed' },
      ]}
    />
  )
}

export function ExpensesPage() {
  return (
    <CrudModulePage
      title="Business & Site Expenses"
      subtitle="Track site overheads, utilities, transport, safety supplies, and petty expenses"
      table={db.expenses}
      entityType="Expense"
      refPrefix="EXP"
      columns={[
        { key: 'referenceNumber', header: 'Expense #', type: 'mono' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'category', header: 'Category' },
        { key: 'description', header: 'Description' },
        { key: 'expenseDate', header: 'Date', type: 'date' },
        { key: 'amount', header: 'Amount', type: 'currency' },
        { key: 'paymentMethod', header: 'Method' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'category', label: 'Category', type: 'select', options: EXPENSE_CATEGORIES, required: true },
        { name: 'description', label: 'Description', type: 'text', required: true },
        { name: 'expenseDate', label: 'Expense Date', type: 'date', required: true },
        { name: 'amount', label: 'Amount (₹)', type: 'number', required: true },
        { name: 'paymentMethod', label: 'Payment Method', type: 'select', options: PAYMENT_METHODS },
        { name: 'recordedBy', label: 'Recorded By', type: 'text', defaultValue: 'Prakash Kumar' },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Submitted', 'Approved', 'Rejected', 'Paid', 'Reversed'], defaultValue: 'Submitted' },
      ]}
    />
  )
}

export function AdvancesPage() {
  return (
    <CrudModulePage
      title="Advances Ledger"
      subtitle="Client, supplier, contractor, labour, and site petty-cash advances tracked separately from revenue/cost"
      table={db.advances}
      entityType="Advance"
      refPrefix="ADV"
      columns={[
        { key: 'referenceNumber', header: 'Adv #', type: 'mono' },
        { key: 'advanceType', header: 'Type' },
        { key: 'partyName', header: 'Party' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'advanceDate', header: 'Date', type: 'date' },
        { key: 'originalAmount', header: 'Original', type: 'currency' },
        { key: 'recoveredAmount', header: 'Recovered', type: 'currency' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'advanceType', label: 'Advance Type', type: 'select', options: ['Client advance received', 'Supplier advance paid', 'Contractor advance paid', 'Labour advance paid', 'Employee advance paid', 'Site petty cash advance'], required: true },
        { name: 'partyName', label: 'Party Name', type: 'text', required: true },
        { name: 'projectId', label: 'Project', type: 'project' },
        { name: 'advanceDate', label: 'Date', type: 'date', required: true },
        { name: 'originalAmount', label: 'Original Amount (₹)', type: 'number', required: true },
        { name: 'recoveredAmount', label: 'Recovered Amount (₹)', type: 'number' },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Partially recovered', 'Settled'], defaultValue: 'Active' },
      ]}
    />
  )
}

export function RetentionPage({ typeFilter }: { typeFilter?: 'Client retention receivable' | 'Contractor retention payable' }) {
  return (
    <CrudModulePage
      title={typeFilter ? `${typeFilter}` : 'Retention Management Ledger'}
      subtitle="Held client retention receivables and contractor retention payables"
      table={db.retentions}
      entityType="Retention"
      refPrefix="RET"
      filterFn={typeFilter ? (r) => r.retentionType === typeFilter : undefined}
      columns={[
        { key: 'referenceNumber', header: 'Ref #', type: 'mono' },
        { key: 'retentionType', header: 'Type' },
        { key: 'partyName', header: 'Party' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'sourceRef', header: 'Source Bill', type: 'mono' },
        { key: 'amount', header: 'Held Amount', type: 'currency' },
        { key: 'releasedAmount', header: 'Released', type: 'currency' },
        { key: 'expectedReleaseDate', header: 'Exp. Release', type: 'date' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'retentionType', label: 'Type', type: 'select', options: ['Client retention receivable', 'Contractor retention payable'], required: true },
        { name: 'partyName', label: 'Party Name', type: 'text', required: true },
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'sourceRef', label: 'Source Bill Ref', type: 'text', required: true },
        { name: 'retentionPct', label: 'Retention %', type: 'number', defaultValue: 5 },
        { name: 'amount', label: 'Amount (₹)', type: 'number', required: true },
        { name: 'releasedAmount', label: 'Released (₹)', type: 'number' },
        { name: 'expectedReleaseDate', label: 'Expected Release', type: 'date' },
        { name: 'status', label: 'Status', type: 'select', options: ['Held', 'Partially released', 'Eligible for release', 'Released', 'Disputed'], defaultValue: 'Held' },
      ]}
    />
  )
}
