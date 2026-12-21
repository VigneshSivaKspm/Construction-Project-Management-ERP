import { db } from '@/database/db'
import { CrudModulePage } from '@/components/common/CrudModulePage'
import { LABOUR_CATEGORIES } from '@/config/constants'
import { formatINRCompact, sumMoney } from '@/utils/format'

export function EmployeesPage({ designationFilter }: { designationFilter?: string }) {
  return (
    <CrudModulePage
      title={designationFilter ? `${designationFilter}s` : 'Employees & Engineering Staff'}
      subtitle="Manage project managers, site engineers, supervisors, QS, and office personnel"
      table={db.employees}
      entityType="Employee"
      refPrefix="EMP"
      filterFn={designationFilter ? (r) => r.designation.toLowerCase().includes(designationFilter.toLowerCase()) : undefined}
      columns={[
        { key: 'referenceNumber', header: 'Emp ID', type: 'mono' },
        { key: 'fullName', header: 'Name' },
        { key: 'designation', header: 'Designation' },
        { key: 'department', header: 'Department' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'mobile', header: 'Mobile' },
        { key: 'monthlySalary', header: 'Monthly Salary', type: 'currency' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'fullName', label: 'Full Name', type: 'text', required: true },
        { name: 'designation', label: 'Designation', type: 'text', required: true },
        { name: 'department', label: 'Department', type: 'select', options: ['Operations', 'Engineering', 'Commercial', 'Support', 'HR', 'Finance'], required: true },
        { name: 'projectId', label: 'Assigned Project', type: 'project' },
        { name: 'mobile', label: 'Mobile', type: 'text', required: true },
        { name: 'email', label: 'Email', type: 'text' },
        { name: 'joiningDate', label: 'Joining Date', type: 'date' },
        { name: 'monthlySalary', label: 'Monthly Salary (₹)', type: 'number', required: true },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'On leave', 'Temporarily inactive', 'Resigned', 'Archived'], defaultValue: 'Active' },
      ]}
    />
  )
}

export function LabourPage() {
  return (
    <CrudModulePage
      title="Labour Master"
      subtitle="Skilled, semi-skilled, and unskilled construction workforce directory"
      table={db.labourWorkers}
      entityType="Labour"
      refPrefix="LAB"
      kpiCards={(rows) => [
        { label: 'Total Workers', value: rows.length },
        { label: 'Skilled', value: rows.filter((r) => r.skillLevel === 'Skilled').length, tone: 'success' },
        { label: 'Safety Inducted', value: rows.filter((r) => r.safetyInducted).length, tone: 'info' },
        { label: 'Pending Induction', value: rows.filter((r) => !r.safetyInducted).length, tone: 'warning' },
      ]}
      columns={[
        { key: 'referenceNumber', header: 'Labour ID', type: 'mono' },
        { key: 'name', header: 'Worker Name' },
        { key: 'category', header: 'Category' },
        { key: 'skillLevel', header: 'Skill' },
        { key: 'contractorId', header: 'Contractor', type: 'contractor' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'dailyWage', header: 'Daily Wage', type: 'currency' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'name', label: 'Worker Name', type: 'text', required: true },
        { name: 'mobile', label: 'Mobile', type: 'text', required: true },
        { name: 'category', label: 'Labour Category', type: 'select', options: LABOUR_CATEGORIES, required: true },
        { name: 'skillLevel', label: 'Skill Level', type: 'select', options: ['Skilled', 'Semi-skilled', 'Unskilled'], required: true },
        { name: 'contractorId', label: 'Contractor', type: 'contractor' },
        { name: 'projectId', label: 'Assigned Project', type: 'project' },
        { name: 'dailyWage', label: 'Daily Wage (₹)', type: 'number', required: true },
        { name: 'overtimeRate', label: 'Overtime Rate/hr (₹)', type: 'number' },
        { name: 'safetyInducted', label: 'Safety Inducted', type: 'checkbox' },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive', 'Archived'], defaultValue: 'Active' },
      ]}
    />
  )
}

export function LabourGroupsPage() {
  return (
    <CrudModulePage
      title="Labour Groups / Gangs"
      subtitle="Organize site crews by trade category, gang leader, and contractor"
      table={db.labourGroups}
      entityType="LabourGroup"
      columns={[
        { key: 'name', header: 'Group Name' },
        { key: 'leaderName', header: 'Gang Leader' },
        { key: 'workCategory', header: 'Trade Category' },
        { key: 'contractorId', header: 'Contractor', type: 'contractor' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'memberCount', header: 'Members', type: 'number' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'name', label: 'Group Name', type: 'text', required: true },
        { name: 'leaderName', label: 'Leader Name', type: 'text', required: true },
        { name: 'workCategory', label: 'Work Category', type: 'select', options: LABOUR_CATEGORIES, required: true },
        { name: 'contractorId', label: 'Contractor', type: 'contractor' },
        { name: 'projectId', label: 'Project', type: 'project' },
        { name: 'memberCount', label: 'Member Count', type: 'number', required: true },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], defaultValue: 'Active' },
      ]}
    />
  )
}

export function AttendancePage({ overtimeOnly = false, title }: { overtimeOnly?: boolean; title?: string }) {
  return (
    <CrudModulePage
      title={title ?? (overtimeOnly ? 'Overtime Records' : 'Attendance & Timesheets')}
      subtitle="Daily labour and staff attendance with regular hours, overtime, and approval workflow"
      table={db.attendance}
      entityType="Attendance"
      filterFn={overtimeOnly ? (r) => r.overtimeHours > 0 : undefined}
      columns={[
        { key: 'date', header: 'Date', type: 'date' },
        { key: 'personName', header: 'Worker / Employee' },
        { key: 'personType', header: 'Type' },
        { key: 'projectId', header: 'Project', type: 'project' },
        { key: 'shift', header: 'Shift' },
        { key: 'regularHours', header: 'Reg Hrs', type: 'number' },
        { key: 'overtimeHours', header: 'OT Hrs', type: 'number' },
        { key: 'status', header: 'Attendance', type: 'status' },
        { key: 'approvalStatus', header: 'Approval', type: 'status' },
      ]}
      formFields={[
        { name: 'personType', label: 'Type', type: 'select', options: ['Labour', 'Employee'], defaultValue: 'Labour', required: true },
        { name: 'personName', label: 'Name', type: 'text', required: true },
        { name: 'projectId', label: 'Project', type: 'project', required: true },
        { name: 'date', label: 'Date', type: 'date', required: true },
        { name: 'shift', label: 'Shift', type: 'select', options: ['Day', 'Night'], defaultValue: 'Day' },
        { name: 'checkIn', label: 'Check-in', type: 'text', defaultValue: '08:00' },
        { name: 'checkOut', label: 'Check-out', type: 'text', defaultValue: '17:30' },
        { name: 'regularHours', label: 'Regular Hours', type: 'number', defaultValue: 8 },
        { name: 'overtimeHours', label: 'Overtime Hours', type: 'number', defaultValue: 0 },
        { name: 'status', label: 'Attendance Status', type: 'select', options: ['Present', 'Absent', 'Half day', 'Leave', 'Holiday', 'Weekly off'], defaultValue: 'Present' },
        { name: 'approvalStatus', label: 'Approval Status', type: 'select', options: ['Draft', 'Submitted', 'Approved', 'Rejected'], defaultValue: 'Submitted' },
      ]}
    />
  )
}

export function PayrollPage({ personType }: { personType: 'Employee' | 'Labour' }) {
  return (
    <CrudModulePage
      title={personType === 'Labour' ? 'Labour Wages Register' : 'Employee Salary & Payroll'}
      subtitle="Configurable demonstration calculations — not certified statutory payroll compliance"
      table={db.payroll}
      entityType={personType === 'Labour' ? 'Wage' : 'Salary'}
      refPrefix={personType === 'Labour' ? 'WAGE' : 'PAYR'}
      filterFn={(r) => r.personType === personType}
      defaultValues={{ personType }}
      kpiCards={(rows) => [
        { label: 'Records', value: rows.length },
        { label: 'Total Net Payable', value: formatINRCompact(sumMoney(rows.map((r) => r.netPayable))), tone: 'accent' },
        { label: 'Total Paid', value: formatINRCompact(sumMoney(rows.map((r) => r.paidAmount))), tone: 'success' },
        { label: 'Outstanding', value: formatINRCompact(sumMoney(rows.map((r) => Math.max(0, r.netPayable - r.paidAmount)))), tone: 'warning' },
      ]}
      columns={[
        { key: 'referenceNumber', header: 'Ref #', type: 'mono' },
        { key: 'personName', header: 'Name' },
        { key: 'period', header: 'Period' },
        { key: 'payableDays', header: 'Days', type: 'number' },
        { key: 'regularEarnings', header: 'Regular', type: 'currency' },
        { key: 'overtimeEarnings', header: 'Overtime', type: 'currency' },
        { key: 'advanceRecovery', header: 'Adv. Rec.', type: 'currency' },
        { key: 'netPayable', header: 'Net Payable', type: 'currency' },
        { key: 'status', header: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'personName', label: 'Name', type: 'text', required: true },
        { name: 'period', label: 'Period', type: 'text', required: true },
        { name: 'payableDays', label: 'Payable Days', type: 'number', required: true },
        { name: 'regularEarnings', label: 'Regular Earnings (₹)', type: 'number', required: true },
        { name: 'overtimeEarnings', label: 'Overtime Earnings (₹)', type: 'number' },
        { name: 'allowances', label: 'Allowances (₹)', type: 'number' },
        { name: 'deductions', label: 'Deductions (₹)', type: 'number' },
        { name: 'advanceRecovery', label: 'Advance Recovery (₹)', type: 'number' },
        { name: 'netPayable', label: 'Net Payable (₹)', type: 'number', required: true },
        { name: 'paidAmount', label: 'Paid Amount (₹)', type: 'number' },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Calculated', 'Under review', 'Approved', 'Partially paid', 'Paid', 'Reversed'], defaultValue: 'Draft' },
      ]}
    />
  )
}
