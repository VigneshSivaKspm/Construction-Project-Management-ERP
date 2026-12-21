import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/database/db'
import { CrudModulePage } from '@/components/common/CrudModulePage'
import { CLIENT_TYPES, TAMIL_NADU_CITIES } from '@/config/constants'
import { formatINRCompact, sumMoney } from '@/utils/format'

export function ClientsPage() {
  const projects = useLiveQuery(() => db.projects.toArray(), [], [])
  const invoices = useLiveQuery(() => db.invoices.toArray(), [], [])

  return (
    <CrudModulePage
      title="Client Management"
      subtitle="Centralized directory of residential, commercial, industrial, and institutional construction clients"
      table={db.clients}
      entityType="Client"
      refPrefix="CLT"
      kpiCards={(rows) => [
        { label: 'Total Clients', value: rows.length },
        { label: 'Active Clients', value: rows.filter((r) => r.status === 'Active').length, tone: 'success' },
        { label: 'Total Contracted', value: formatINRCompact(sumMoney(projects.map((p) => p.revisedContractValue))), tone: 'accent' },
        { label: 'Total Invoiced', value: formatINRCompact(sumMoney(invoices.map((i) => i.totalAmount))), tone: 'info' },
      ]}
      columns={[
        { key: 'referenceNumber', header: 'Client ID', type: 'mono' },
        { key: 'companyName', header: 'Company / Name' },
        { key: 'fullName', header: 'Contact Person' },
        { key: 'clientType', header: 'Type' },
        { key: 'mobile', header: 'Mobile' },
        { key: 'email', header: 'Email' },
        { key: 'city', header: 'City' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'companyName', label: 'Company Name', type: 'text', required: true },
        { name: 'fullName', label: 'Full Name / Contact Person', type: 'text', required: true },
        { name: 'clientType', label: 'Client Type', type: 'select', options: CLIENT_TYPES, required: true },
        { name: 'mobile', label: 'Primary Mobile', type: 'text', required: true },
        { name: 'email', label: 'Email', type: 'text', required: true },
        { name: 'city', label: 'City', type: 'select', options: TAMIL_NADU_CITIES, required: true },
        { name: 'billingAddress', label: 'Billing Address', type: 'textarea' },
        { name: 'gstin', label: 'GSTIN Reference', type: 'text' },
        { name: 'status', label: 'Status', type: 'select', options: ['Prospect', 'Active', 'Completed', 'Inactive', 'Archived'], defaultValue: 'Active' },
      ]}
    />
  )
}
