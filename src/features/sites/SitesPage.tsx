import { db } from '@/database/db'
import { CrudModulePage } from '@/components/common/CrudModulePage'

export function SitesPage() {
  return (
    <CrudModulePage
      title="Construction Sites & Work Zones"
      subtitle="Multi-site operational tracking across all active construction projects"
      table={db.sites}
      entityType="Site"
      refPrefix="SITE"
      kpiCards={(rows) => [
        { label: 'Total Sites', value: rows.length },
        { label: 'Active Sites', value: rows.filter((r) => r.status === 'Active').length, tone: 'success' },
        { label: 'Total Site Labour', value: rows.reduce((a, r) => a + (r.labourCount || 0), 0), tone: 'accent' },
        { label: 'Completed Sites', value: rows.filter((r) => r.status === 'Completed').length, tone: 'info' },
      ]}
      columns={[
        { key: 'referenceNumber', header: 'Site ID', type: 'mono' },
        { key: 'name', header: 'Site Name' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'siteEngineer', header: 'Site Engineer' },
        { key: 'labourCount', header: 'Labour', type: 'number' },
        { key: 'currentActivity', header: 'Current Activity' },
        { key: 'progress', header: 'Progress %', type: 'number' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'name', label: 'Site Name', type: 'text', required: true },
        { name: 'code', label: 'Site Code', type: 'text', required: true },
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'workZone', label: 'Work Zone', type: 'text' },
        { name: 'siteEngineer', label: 'Site Engineer', type: 'text' },
        { name: 'siteSupervisor', label: 'Site Supervisor', type: 'text' },
        { name: 'labourCount', label: 'Labour Count', type: 'number' },
        { name: 'currentActivity', label: 'Current Activity', type: 'text' },
        { name: 'progress', label: 'Progress (%)', type: 'number' },
        { name: 'status', label: 'Status', type: 'select', options: ['Planned', 'Active', 'Temporarily closed', 'Completed', 'Archived'], defaultValue: 'Active' },
      ]}
    />
  )
}
