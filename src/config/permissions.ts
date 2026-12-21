export type UserRoleId =
  | 'super_admin'
  | 'business_owner'
  | 'branch_manager'
  | 'project_manager'
  | 'planning_engineer'
  | 'site_engineer'
  | 'site_supervisor'
  | 'quantity_surveyor'
  | 'estimation_engineer'
  | 'procurement_manager'
  | 'storekeeper'
  | 'accountant'
  | 'hr_admin'
  | 'contractor'
  | 'quality_engineer'
  | 'safety_officer'
  | 'equipment_manager'
  | 'doc_executive'
  | 'client_viewer'

export type PermissionAction =
  | 'view'
  | 'create'
  | 'edit'
  | 'archive'
  | 'delete'
  | 'assign'
  | 'submit'
  | 'approve'
  | 'reject'
  | 'post'
  | 'reverse'
  | 'export'
  | 'manage_settings'

export type ModuleKey =
  | 'dashboard'
  | 'projects'
  | 'clients'
  | 'estimation'
  | 'planning'
  | 'site_ops'
  | 'procurement'
  | 'inventory'
  | 'workforce'
  | 'contractors'
  | 'equipment'
  | 'finance'
  | 'quality'
  | 'safety'
  | 'changes'
  | 'documents'
  | 'handover'
  | 'reports'
  | 'settings'

export interface RoleDefinition {
  id: UserRoleId
  name: string
  shortLabel: string
  description: string
  defaultUserName: string
  defaultEmail: string
  modules: ModuleKey[] | 'all'
  actions: PermissionAction[]
  readOnly?: boolean
}

const ALL_ACTIONS: PermissionAction[] = [
  'view',
  'create',
  'edit',
  'archive',
  'delete',
  'assign',
  'submit',
  'approve',
  'reject',
  'post',
  'reverse',
  'export',
  'manage_settings',
]

export const ROLES: RoleDefinition[] = [
  {
    id: 'super_admin',
    name: 'Super Administrator',
    shortLabel: 'Super Admin',
    description: 'Complete unrestricted demonstration access to all ERP modules and settings.',
    defaultUserName: 'Vetrivel Murugan',
    defaultEmail: 'admin@leoconstruction.demo',
    modules: 'all',
    actions: ALL_ACTIONS,
  },
  {
    id: 'business_owner',
    name: 'Business Owner',
    shortLabel: 'Owner',
    description: 'Executive dashboard, financial summaries, project performance, and approvals.',
    defaultUserName: 'Senthil Nathan',
    defaultEmail: 'owner@leoconstruction.demo',
    modules: 'all',
    actions: ['view', 'approve', 'reject', 'export', 'assign'],
  },
  {
    id: 'branch_manager',
    name: 'Branch Manager',
    shortLabel: 'Branch Mgr',
    description: 'Regional branch operations, project oversight, and procurement approvals.',
    defaultUserName: 'Karthikeyan S',
    defaultEmail: 'branch@leoconstruction.demo',
    modules: 'all',
    actions: ['view', 'create', 'edit', 'assign', 'approve', 'reject', 'export'],
  },
  {
    id: 'project_manager',
    name: 'Project Manager',
    shortLabel: 'Project Mgr',
    description: 'Assigned project execution, scheduling, budgets, DPR approvals, and team oversight.',
    defaultUserName: 'Aravind Subramanian',
    defaultEmail: 'pm@leoconstruction.demo',
    modules: [
      'dashboard', 'projects', 'clients', 'estimation', 'planning', 'site_ops',
      'procurement', 'inventory', 'workforce', 'contractors', 'equipment', 'finance',
      'quality', 'safety', 'changes', 'documents', 'handover', 'reports',
    ],
    actions: ['view', 'create', 'edit', 'assign', 'submit', 'approve', 'reject', 'export'],
  },
  {
    id: 'planning_engineer',
    name: 'Planning Engineer',
    shortLabel: 'Planning Eng',
    description: 'WBS, scheduling, Gantt chart, milestones, baselines, and progress tracking.',
    defaultUserName: 'Deepak Raj',
    defaultEmail: 'planning@leoconstruction.demo',
    modules: ['dashboard', 'projects', 'planning', 'site_ops', 'changes', 'documents', 'reports'],
    actions: ['view', 'create', 'edit', 'submit', 'export'],
  },
  {
    id: 'site_engineer',
    name: 'Site Engineer',
    shortLabel: 'Site Eng',
    description: 'Daily progress reports, measurements, site diary, attendance, and material requests.',
    defaultUserName: 'Prakash Kumar',
    defaultEmail: 'site@leoconstruction.demo',
    modules: ['dashboard', 'projects', 'planning', 'site_ops', 'procurement', 'inventory', 'workforce', 'quality', 'safety', 'documents'],
    actions: ['view', 'create', 'edit', 'submit', 'export'],
  },
  {
    id: 'site_supervisor',
    name: 'Site Supervisor',
    shortLabel: 'Supervisor',
    description: 'Field supervision, labour attendance, daily site activity logs, and safety checks.',
    defaultUserName: 'Manikandan R',
    defaultEmail: 'supervisor@leoconstruction.demo',
    modules: ['dashboard', 'site_ops', 'workforce', 'inventory', 'safety', 'equipment'],
    actions: ['view', 'create', 'submit'],
  },
  {
    id: 'quantity_surveyor',
    name: 'Quantity Surveyor',
    shortLabel: 'QS',
    description: 'BOQ, estimation, measurement certification, variations, contractor & RA billing.',
    defaultUserName: 'Priya Dharshini',
    defaultEmail: 'qs@leoconstruction.demo',
    modules: ['dashboard', 'projects', 'estimation', 'site_ops', 'contractors', 'finance', 'changes', 'reports'],
    actions: ['view', 'create', 'edit', 'submit', 'approve', 'export'],
  },
  {
    id: 'estimation_engineer',
    name: 'Estimation Engineer',
    shortLabel: 'Estimator',
    description: 'Enquiries, tenders, cost estimates, rate analysis, BOQ, and quotations.',
    defaultUserName: 'Vigneshwaran T',
    defaultEmail: 'estimation@leoconstruction.demo',
    modules: ['dashboard', 'clients', 'estimation', 'projects', 'documents', 'reports'],
    actions: ['view', 'create', 'edit', 'submit', 'export'],
  },
  {
    id: 'procurement_manager',
    name: 'Procurement Manager',
    shortLabel: 'Procurement',
    description: 'Requisitions, RFQs, supplier quotation comparison, POs, and supplier management.',
    defaultUserName: 'Balasubramanian K',
    defaultEmail: 'procurement@leoconstruction.demo',
    modules: ['dashboard', 'projects', 'procurement', 'inventory', 'finance', 'reports'],
    actions: ['view', 'create', 'edit', 'approve', 'reject', 'submit', 'export'],
  },
  {
    id: 'storekeeper',
    name: 'Storekeeper',
    shortLabel: 'Storekeeper',
    description: 'GRNs, site inventory, material issues, returns, stock transfers, and adjustments.',
    defaultUserName: 'Selvakumar M',
    defaultEmail: 'store@leoconstruction.demo',
    modules: ['dashboard', 'procurement', 'inventory', 'site_ops', 'reports'],
    actions: ['view', 'create', 'edit', 'post', 'submit', 'export'],
  },
  {
    id: 'accountant',
    name: 'Accountant',
    shortLabel: 'Accountant',
    description: 'Client invoices, RA bills, collections, supplier & contractor bills, expenses, and cash flow.',
    defaultUserName: 'Meenakshi Sundaram',
    defaultEmail: 'accounts@leoconstruction.demo',
    modules: ['dashboard', 'clients', 'projects', 'procurement', 'contractors', 'workforce', 'finance', 'reports'],
    actions: ['view', 'create', 'edit', 'post', 'approve', 'reverse', 'export'],
  },
  {
    id: 'hr_admin',
    name: 'HR Administrator',
    shortLabel: 'HR Admin',
    description: 'Employees, labour master, attendance, timesheets, wages, and payroll.',
    defaultUserName: 'Kavitha Raman',
    defaultEmail: 'hr@leoconstruction.demo',
    modules: ['dashboard', 'workforce', 'finance', 'reports'],
    actions: ['view', 'create', 'edit', 'approve', 'post', 'export'],
  },
  {
    id: 'contractor',
    name: 'Contractor',
    shortLabel: 'Contractor',
    description: 'Assigned work orders, progress updates, bills, and retention view.',
    defaultUserName: 'Murugesan Velu',
    defaultEmail: 'contractor@leoconstruction.demo',
    modules: ['dashboard', 'contractors', 'site_ops', 'workforce', 'safety'],
    actions: ['view', 'create', 'submit'],
  },
  {
    id: 'quality_engineer',
    name: 'Quality Engineer',
    shortLabel: 'QA/QC Eng',
    description: 'Quality inspections, checklists, material testing, NCRs, and snag clearance.',
    defaultUserName: 'Anitha Krishnan',
    defaultEmail: 'quality@leoconstruction.demo',
    modules: ['dashboard', 'projects', 'site_ops', 'quality', 'handover', 'documents', 'reports'],
    actions: ['view', 'create', 'edit', 'approve', 'reject', 'submit', 'export'],
  },
  {
    id: 'safety_officer',
    name: 'Safety Officer',
    shortLabel: 'Safety',
    description: 'Safety inspections, observations, incidents, toolbox meetings, and PPE records.',
    defaultUserName: 'Saravanan P',
    defaultEmail: 'safety@leoconstruction.demo',
    modules: ['dashboard', 'projects', 'site_ops', 'safety', 'documents', 'reports'],
    actions: ['view', 'create', 'edit', 'approve', 'submit', 'export'],
  },
  {
    id: 'equipment_manager',
    name: 'Equipment Manager',
    shortLabel: 'Equipment',
    description: 'Fleet allocation, usage logs, fuel tracking, rentals, and maintenance schedules.',
    defaultUserName: 'Dinesh Babu',
    defaultEmail: 'equipment@leoconstruction.demo',
    modules: ['dashboard', 'projects', 'equipment', 'inventory', 'reports'],
    actions: ['view', 'create', 'edit', 'assign', 'submit', 'export'],
  },
  {
    id: 'doc_executive',
    name: 'Documentation Executive',
    shortLabel: 'Doc Control',
    description: 'Document centre, drawing revisions, contracts, expiry alerts, and handover packs.',
    defaultUserName: 'Divya Bharathi',
    defaultEmail: 'docs@leoconstruction.demo',
    modules: ['dashboard', 'projects', 'documents', 'handover', 'reports'],
    actions: ['view', 'create', 'edit', 'archive', 'export'],
  },
  {
    id: 'client_viewer',
    name: 'Client Viewer',
    shortLabel: 'Client (RO)',
    description: 'Simulated read-only portal view for project progress, invoices, and approved documents.',
    defaultUserName: 'Ramesh Lakshmanan',
    defaultEmail: 'client@example.demo',
    modules: ['dashboard', 'projects', 'planning', 'finance', 'documents', 'handover'],
    actions: ['view', 'export'],
    readOnly: true,
  },
]

export function getRoleById(roleId: UserRoleId): RoleDefinition {
  return ROLES.find((r) => r.id === roleId) ?? ROLES[0]
}

export function canAccessModule(roleId: UserRoleId, moduleKey: ModuleKey): boolean {
  const role = getRoleById(roleId)
  if (role.modules === 'all') return true
  return role.modules.includes(moduleKey)
}

export function canPerformAction(roleId: UserRoleId, action: PermissionAction): boolean {
  const role = getRoleById(roleId)
  return role.actions.includes(action)
}
