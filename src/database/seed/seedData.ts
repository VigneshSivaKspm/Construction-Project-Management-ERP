import { db } from '@/database/db'
import {
  BUDGET_CATEGORIES,
  CLIENT_TYPES,
  CONTRACT_TYPES,
  DRAWING_DISCIPLINES,
  EQUIPMENT_CATEGORIES,
  EXPENSE_CATEGORIES,
  LABOUR_CATEGORIES,
  MATERIAL_CATEGORIES,
  PROJECT_TYPES,
  TAMIL_NADU_CITIES,
  WEATHER_OPTIONS,
} from '@/config/constants'
import { addMoney, daysOffsetISO, fromPaise, nowISO, roundQty, toPaise } from '@/utils/format'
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

// Deterministic PRNG (Mulberry32)
function createRng(seed = 20261221) {
  let s = seed
  return () => {
    s |= 0
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const PERSON_NAMES = [
  'Aravind Subramanian', 'Senthil Nathan', 'Karthikeyan S', 'Priya Dharshini',
  'Vigneshwaran T', 'Prakash Kumar', 'Manikandan R', 'Balasubramanian K',
  'Selvakumar M', 'Meenakshi Sundaram', 'Kavitha Raman', 'Anitha Krishnan',
  'Saravanan P', 'Dinesh Babu', 'Divya Bharathi', 'Ramesh Lakshmanan',
  'Murugesan Velu', 'Suresh Pandian', 'Deepak Raj', 'Nandhini Balasubramani',
  'Rajeshwari M', 'Gopinath V', 'Sivakumar N', 'Thirumaran K', 'Jayaprakash S',
  'Aishwarya Devi', 'Bharath Kumar', 'Chandrasekar P', 'Elango R', 'Ganesh Moorthy',
  'Harishankar T', 'Jaganathan S', 'Kumaran D', 'Logeshwaran V', 'Muthukumar R',
]

const COMPANY_SUFFIXES = [
  'Builders & Developers', 'Infra Ventures Pvt Ltd', 'Holdings LLP',
  'Textiles Pvt Ltd', 'Industrial Estates', 'Educational Trust',
  'Healthcare Foundations', 'Commercial Properties', 'Agri Logistics',
]

const PROJECT_DEFS: Array<{
  name: string
  type: string
  city: string
  contractVal: number
  budget: number
  planned: number
  actual: number
  status: Project['status']
  scheduleStatus: Project['scheduleStatus']
  floors: number
  area: number
  startOffset: number
  endOffset: number
}> = [
  { name: 'Kongu Grand Residency', type: 'Apartment construction', city: 'Salem', contractVal: 48500000, budget: 41200000, planned: 72, actual: 68, status: 'In progress', scheduleStatus: 'On schedule', floors: 6, area: 34500, startOffset: -210, endOffset: 120 },
  { name: 'Emerald Heights Apartments', type: 'Apartment construction', city: 'Coimbatore', contractVal: 76000000, budget: 64500000, planned: 58, actual: 49, status: 'Delayed', scheduleStatus: 'Delayed', floors: 8, area: 52000, startOffset: -240, endOffset: 165 },
  { name: 'Skyline Commercial Complex', type: 'Commercial building', city: 'Chennai', contractVal: 125000000, budget: 104000000, planned: 64, actual: 66, status: 'In progress', scheduleStatus: 'Ahead', floors: 10, area: 78000, startOffset: -280, endOffset: 180 },
  { name: 'Greenfield Independent Villas', type: 'Villa construction', city: 'Erode', contractVal: 32000000, budget: 26800000, planned: 84, actual: 82, status: 'In progress', scheduleStatus: 'On schedule', floors: 2, area: 21400, startOffset: -195, endOffset: 55 },
  { name: 'Horizon Industrial Warehouse', type: 'Warehouse', city: 'Tiruppur', contractVal: 54000000, budget: 46200000, planned: 45, actual: 41, status: 'In progress', scheduleStatus: 'At risk', floors: 1, area: 68000, startOffset: -130, endOffset: 140 },
  { name: 'Cauvery Business Centre', type: 'Commercial building', city: 'Trichy', contractVal: 68000000, budget: 57500000, planned: 100, actual: 100, status: 'Completed', scheduleStatus: 'Completed', floors: 5, area: 41000, startOffset: -420, endOffset: -25 },
  { name: 'Silver Oak Residential Development', type: 'Apartment construction', city: 'Madurai', contractVal: 42000000, budget: 35600000, planned: 28, actual: 26, status: 'Mobilization', scheduleStatus: 'On schedule', floors: 5, area: 29500, startOffset: -65, endOffset: 290 },
  { name: 'Metro Point Office Building', type: 'Commercial building', city: 'Hosur', contractVal: 89000000, budget: 74500000, planned: 52, actual: 44, status: 'Delayed', scheduleStatus: 'Delayed', floors: 7, area: 54000, startOffset: -190, endOffset: 175 },
  { name: 'Sunrise Institutional Campus', type: 'Institutional building', city: 'Namakkal', contractVal: 62000000, budget: 52800000, planned: 61, actual: 60, status: 'In progress', scheduleStatus: 'On schedule', floors: 4, area: 44500, startOffset: -180, endOffset: 130 },
  { name: 'Blue Ridge Renovation Project', type: 'Renovation', city: 'Karur', contractVal: 14500000, budget: 12100000, planned: 100, actual: 100, status: 'Handed over', scheduleStatus: 'Completed', floors: 3, area: 14800, startOffset: -240, endOffset: -40 },
  { name: 'Riverstone Gated Community', type: 'Villa construction', city: 'Gobichettipalayam', contractVal: 58000000, budget: 48900000, planned: 36, actual: 34, status: 'In progress', scheduleStatus: 'On schedule', floors: 2, area: 39000, startOffset: -110, endOffset: 230 },
  { name: 'Grand Avenue Turnkey Residence', type: 'Turnkey project', city: 'Dharmapuri', contractVal: 18500000, budget: 15400000, planned: 12, actual: 10, status: 'Planning', scheduleStatus: 'On schedule', floors: 3, area: 9200, startOffset: -20, endOffset: 260 },
]

const MATERIAL_DEFS: Array<[string, string, string, number, string]> = [
  ['OPC 53 Grade Cement', 'Cement', 'bags', 395, 'UltraTech / Ramco (demo)'],
  ['PPC Cement', 'Cement', 'bags', 365, 'Dalmia / Chettinad (demo)'],
  ['TMT Steel Fe550D 8mm', 'Reinforcement steel', 'MT', 61500, 'TISCON / Agni (demo)'],
  ['TMT Steel Fe550D 12mm', 'Reinforcement steel', 'MT', 59800, 'TISCON / Agni (demo)'],
  ['TMT Steel Fe550D 16mm', 'Reinforcement steel', 'MT', 59200, 'TISCON / Agni (demo)'],
  ['TMT Steel Fe550D 20mm', 'Reinforcement steel', 'MT', 59000, 'TISCON / Agni (demo)'],
  ['Manufactured Sand (M-Sand)', 'Sand', 'cft', 48, 'Double-washed zone II'],
  ['Plastering Sand (P-Sand)', 'Sand', 'cft', 62, 'Fine graded'],
  ['20mm Blue Metal Aggregate', 'Aggregates', 'cft', 36, 'Crushed granite'],
  ['12mm Blue Metal Aggregate', 'Aggregates', 'cft', 40, 'Crushed granite'],
  ['AAC Blocks 600x200x150mm', 'Concrete blocks', 'nos', 54, 'Autoclaved aerated'],
  ['Red Clay Wire-cut Bricks', 'Bricks', 'nos', 9.5, 'First class kiln'],
  ['Ready-Mix Concrete M25', 'Ready-mix concrete', 'cum', 5450, 'Pumpable mix'],
  ['Ready-Mix Concrete M30', 'Ready-mix concrete', 'cum', 5950, 'Structural mix'],
  ['Binding Wire 18G', 'Binding wire', 'kg', 78, 'Annealed GI'],
  ['Shuttering Plywood 12mm', 'Formwork materials', 'nos', 1150, 'Film-faced marine'],
  ['Vitrified Floor Tiles 2x2', 'Tiles', 'sqft', 68, 'Double-charged'],
  ['Ceramic Wall Tiles', 'Tiles', 'sqft', 48, 'Matte/Glossy'],
  ['Interior Wall Primer', 'Paint', 'litres', 185, 'Acrylic water-based'],
  ['Interior Emulsion Paint', 'Paint', 'litres', 320, 'Low-VOC satin'],
  ['UPVC Conduit Pipe 25mm', 'Electrical materials', 'rmt', 34, 'FRLS medium'],
  ['Copper Wire 2.5 sqmm', 'Electrical materials', 'rmt', 28, 'FR PVC insulated'],
  ['CPVC Plumbing Pipe 1 inch', 'Plumbing materials', 'rmt', 142, 'SDR 11 hot/cold'],
  ['Waterproofing Membrane', 'Waterproofing materials', 'sqm', 240, 'APP modified'],
]

export async function ensureSeeded(): Promise<void> {
  const count = await db.projects.count()
  if (count > 0) return
  await seedDatabase()
}

export async function resetAndReseedDatabase(): Promise<void> {
  await db.transaction('rw', db.tables, async () => {
    for (const table of db.tables) {
      await table.clear()
    }
  })
  await seedDatabase()
}

export async function seedDatabase(): Promise<void> {
  const rng = createRng(20261221)
  const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)]
  const randInt = (min: number, max: number) => Math.floor(rng() * (max - min + 1)) + min
  const ts = nowISO()

  // 1. Business Profile
  const profile: BusinessProfile = {
    id: 'default',
    name: 'LEO Constructions & Infra Pvt Ltd',
    shortName: 'LEO Construction ERP',
    tagline: 'Plan Better. Build Smarter. Deliver Excellence.',
    address: '42, Omalur Main Road, Five Roads',
    city: 'Salem',
    state: 'Tamil Nadu',
    pinCode: '636004',
    phone: '+91 427 244 0100 (demo)',
    email: 'info@leoconstruction.demo',
    website: 'https://www.legendaryone.in/',
    gstin: '33AAACL0000A1Z5',
    registrationNumber: 'CIN-U45201TN2018PTC000000',
    authorizedSignatory: 'Senthil Nathan — Managing Director',
    invoiceFooter: 'Thank you for partnering with LEO Constructions. All amounts in INR. Demonstration record.',
    quotationTerms: '1. Validity 30 days. 2. Taxes as configured. 3. Stage-wise payment terms apply. 4. Demo document.',
    poTerms: '1. Material must conform to agreed specification. 2. Delivery with valid challan. 3. Subject to QC acceptance.',
    currency: 'INR',
    financialYear: '2026-27',
    defaultTaxRate: 18,
    defaultRetentionPct: 5,
    updatedAt: ts,
  }

  // 2. Branches (3)
  const branches: Branch[] = [
    { id: 'br-1', name: 'Salem Headquarters', code: 'SLM-HQ', city: 'Salem', district: 'Salem', state: 'Tamil Nadu', address: '42 Omalur Main Road, Salem', manager: 'Senthil Nathan', phone: '98400 11001', email: 'salem@leoconstruction.demo', status: 'Active', createdAt: ts, updatedAt: ts },
    { id: 'br-2', name: 'Coimbatore Regional Office', code: 'CBE-RO', city: 'Coimbatore', district: 'Coimbatore', state: 'Tamil Nadu', address: '18 Avinashi Road, Peelamedu', manager: 'Karthikeyan S', phone: '98400 11002', email: 'cbe@leoconstruction.demo', status: 'Active', createdAt: ts, updatedAt: ts },
    { id: 'br-3', name: 'Chennai Operations Hub', code: 'CHN-OP', city: 'Chennai', district: 'Chennai', state: 'Tamil Nadu', address: '105 Mount Road, Guindy', manager: 'Aravind Subramanian', phone: '98400 11003', email: 'chennai@leoconstruction.demo', status: 'Active', createdAt: ts, updatedAt: ts },
  ]

  // 3. Clients (25)
  const clients: Client[] = Array.from({ length: 25 }, (_, i) => {
    const city = TAMIL_NADU_CITIES[i % TAMIL_NADU_CITIES.length]
    const fullName = PERSON_NAMES[i % PERSON_NAMES.length]
    const companyName = `${city} ${COMPANY_SUFFIXES[i % COMPANY_SUFFIXES.length]}`
    const status: Client['status'] = i < 16 ? 'Active' : i < 20 ? 'Prospect' : i < 23 ? 'Completed' : 'Inactive'
    return {
      id: `clt-${i + 1}`,
      referenceNumber: `CLT-2026-${String(i + 1).padStart(4, '0')}`,
      fullName,
      companyName,
      clientType: CLIENT_TYPES[i % CLIENT_TYPES.length],
      contactPerson: fullName,
      mobile: `9842${String(100000 + i * 1379).slice(-6)}`,
      email: `client${i + 1}@demo-mail.in`,
      billingAddress: `${12 + i}, Anna Salai, ${city}`,
      siteAddress: `Survey No. ${120 + i * 3}, ${city}`,
      city,
      district: city,
      state: 'Tamil Nadu',
      pinCode: `63${String(6000 + i * 17).slice(-4)}`,
      gstin: i % 2 === 0 ? `33AABCC${1000 + i}D1Z${i % 9}` : undefined,
      preferredComm: i % 2 === 0 ? 'Email' : 'Phone',
      relationshipManager: PERSON_NAMES[(i + 5) % 8],
      branchId: branches[i % 3].id,
      status,
      notes: 'Fictional demonstration client record.',
      createdAt: ts,
      updatedAt: ts,
    }
  })

  const clientActivities: ClientActivityItem[] = clients.slice(0, 15).flatMap((c, i) => [
    {
      id: `ca-${i}-1`,
      clientId: c.id,
      itemType: 'Requirement',
      title: `Architectural & structural scope confirmation for ${c.city} site`,
      date: daysOffsetISO(-30 + i),
      status: i % 3 === 0 ? 'Approved' : 'Open',
      owner: PERSON_NAMES[i % 6],
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: `ca-${i}-2`,
      clientId: c.id,
      itemType: i % 2 === 0 ? 'Meeting' : 'Approval',
      title: i % 2 === 0 ? 'Monthly progress & billing review meeting' : 'Finishing material selection sign-off',
      date: daysOffsetISO(-10 + i),
      status: i % 4 === 0 ? 'Pending' : 'Completed',
      owner: PERSON_NAMES[(i + 2) % 6],
      createdAt: ts,
      updatedAt: ts,
    },
  ])

  // 4. Projects (12)
  const projects: Project[] = PROJECT_DEFS.map((d, i) => ({
    id: `prj-${i + 1}`,
    referenceNumber: `PRJ-2026-${String(i + 1).padStart(4, '0')}`,
    name: d.name,
    clientId: clients[i].id,
    branchId: branches[i % 3].id,
    description: `${d.type} project located in ${d.city}, Tamil Nadu featuring ${d.floors} floor(s) across ${d.area.toLocaleString('en-IN')} sqft built-up area.`,
    projectType: d.type,
    contractType: CONTRACT_TYPES[i % CONTRACT_TYPES.length],
    projectManager: PERSON_NAMES[i % 6],
    planningEngineer: 'Deepak Raj',
    siteEngineer: PERSON_NAMES[5 + (i % 5)],
    siteSupervisor: PERSON_NAMES[10 + (i % 5)],
    priority: d.scheduleStatus === 'Delayed' ? 'Critical' : i % 3 === 0 ? 'High' : 'Medium',
    location: `NH Main Road, ${d.city}`,
    city: d.city,
    district: d.city,
    state: 'Tamil Nadu',
    pinCode: `64${String(1000 + i * 21).slice(-4)}`,
    plotArea: Math.round(d.area * 0.65),
    builtUpArea: d.area,
    carpetArea: Math.round(d.area * 0.82),
    floors: d.floors,
    blocks: d.floors > 5 ? 2 : 1,
    contractDate: daysOffsetISO(d.startOffset - 15),
    plannedStartDate: daysOffsetISO(d.startOffset),
    actualStartDate: d.actual > 0 ? daysOffsetISO(d.startOffset + 3) : undefined,
    plannedCompletionDate: daysOffsetISO(d.endOffset),
    actualCompletionDate: d.status === 'Completed' || d.status === 'Handed over' ? daysOffsetISO(d.endOffset) : undefined,
    originalContractValue: d.contractVal,
    approvedVariations: i % 3 === 0 ? Math.round(d.contractVal * 0.04) : 0,
    revisedContractValue: i % 3 === 0 ? addMoney(d.contractVal, Math.round(d.contractVal * 0.04)) : d.contractVal,
    originalBudget: d.budget,
    approvedBudgetRevisions: i % 4 === 0 ? Math.round(d.budget * 0.025) : 0,
    clientAdvance: Math.round(d.contractVal * 0.1),
    retentionPercentage: 5,
    contingencyAllowance: Math.round(d.budget * 0.03),
    billingMethod: 'Running Account (RA) Bill',
    paymentTerms: '30 days from certification',
    plannedProgress: d.planned,
    actualProgress: d.actual,
    scheduleStatus: d.scheduleStatus,
    status: d.status,
    createdAt: ts,
    updatedAt: ts,
  }))

  // 5. Construction Sites (18)
  const sites: ConstructionSite[] = []
  let siteIdx = 1
  projects.forEach((p, pi) => {
    const count = pi < 6 ? 2 : 1
    for (let s = 0; s < count; s++) {
      const label = count === 2 ? (s === 0 ? 'Block A / Main Tower' : 'Block B / External Works') : 'Main Construction Site'
      sites.push({
        id: `site-${siteIdx}`,
        referenceNumber: `SITE-2026-${String(siteIdx).padStart(4, '0')}`,
        name: `${p.city} — ${label}`,
        code: `${p.city.slice(0, 3).toUpperCase()}-${pi + 1}${s === 0 ? 'A' : 'B'}`,
        projectId: p.id,
        branchId: p.branchId,
        address: p.location,
        workZone: s === 0 ? 'Primary Structure Zone' : 'Finishing & Utilities Zone',
        siteEngineer: p.siteEngineer,
        siteSupervisor: p.siteSupervisor,
        storekeeper: PERSON_NAMES[15 + (siteIdx % 5)],
        safetyOfficer: 'Saravanan P',
        workingHours: '08:00 AM - 06:00 PM',
        openingDate: p.plannedStartDate,
        plannedClosureDate: p.plannedCompletionDate,
        labourCount: p.status === 'Completed' || p.status === 'Handed over' ? 0 : randInt(18, 62),
        currentActivity: p.status === 'Completed' ? 'Handed over / Idle' : pick(['RCC Slab Shuttering', 'Brickwork & Masonry', 'Electrical Conduiting', 'Internal Plastering', 'Column Concreting', 'Flooring Tiles']),
        progress: Math.max(0, Math.min(100, p.actualProgress + (s === 0 ? 3 : -4))),
        status: p.status === 'Completed' || p.status === 'Handed over' ? 'Completed' : p.status === 'Planning' ? 'Planned' : 'Active',
        createdAt: ts,
        updatedAt: ts,
      })
      siteIdx++
    }
  })

  // 6. Suppliers (30)
  const suppliers: Supplier[] = Array.from({ length: 30 }, (_, i) => {
    const city = TAMIL_NADU_CITIES[i % TAMIL_NADU_CITIES.length]
    const cat = MATERIAL_CATEGORIES[i % MATERIAL_CATEGORIES.length]
    return {
      id: `sup-${i + 1}`,
      referenceNumber: `SUP-${String(i + 1).padStart(4, '0')}`,
      name: `${city} ${cat.split(' ')[0]} Traders`,
      companyName: `${city} ${cat} Supply Co.`,
      category: cat,
      contactPerson: PERSON_NAMES[(i + 7) % PERSON_NAMES.length],
      mobile: `9443${String(200000 + i * 2411).slice(-6)}`,
      email: `sales${i + 1}@supplier-demo.in`,
      city,
      address: `${45 + i}, Industrial Estate, ${city}`,
      gstin: `33AABCS${2000 + i}E1Z${i % 9}`,
      paymentTerms: i % 2 === 0 ? 'Net 30 days' : 'Net 45 days',
      creditDays: i % 2 === 0 ? 30 : 45,
      leadTimeDays: randInt(2, 10),
      rating: roundQty(3.6 + rng() * 1.3, 1),
      status: i === 29 ? 'Inactive' : 'Active',
      createdAt: ts,
      updatedAt: ts,
    }
  })

  // 7. Materials (24 rich master materials)
  const materials: Material[] = MATERIAL_DEFS.map(([name, cat, unit, rate, spec], i) => ({
    id: `mat-${i + 1}`,
    referenceNumber: `MAT-${String(i + 1).padStart(4, '0')}`,
    name,
    category: cat,
    brand: spec.split(' ')[0],
    specification: spec,
    baseUnit: unit,
    purchaseUnit: unit,
    conversionFactor: 1,
    standardRate: rate,
    minStock: unit === 'MT' ? 4 : unit === 'bags' ? 120 : unit === 'cft' ? 300 : 50,
    maxStock: unit === 'MT' ? 40 : unit === 'bags' ? 1200 : unit === 'cft' ? 3000 : 800,
    reorderLevel: unit === 'MT' ? 8 : unit === 'bags' ? 200 : unit === 'cft' ? 500 : 120,
    preferredSupplierId: suppliers[i % suppliers.length].id,
    status: 'Active',
    createdAt: ts,
    updatedAt: ts,
  }))

  // 8. Enquiries, Tenders, Estimates, Rate Analysis, Quotations, Contracts
  const enquiries: Enquiry[] = Array.from({ length: 14 }, (_, i) => ({
    id: `enq-${i + 1}`,
    referenceNumber: `ENQ-2026-${String(i + 1).padStart(4, '0')}`,
    clientId: clients[i % clients.length].id,
    projectDescription: `Proposed ${PROJECT_TYPES[i % PROJECT_TYPES.length].toLowerCase()} in ${TAMIL_NADU_CITIES[i % TAMIL_NADU_CITIES.length]}`,
    projectType: PROJECT_TYPES[i % PROJECT_TYPES.length],
    location: TAMIL_NADU_CITIES[i % TAMIL_NADU_CITIES.length],
    approxArea: randInt(4000, 48000),
    estimatedValue: randInt(80, 750) * 100000,
    enquiryDate: daysOffsetISO(-60 + i * 3),
    expectedStartDate: daysOffsetISO(15 + i * 7),
    source: pick(['Referral', 'Direct Inquiry', 'Website', 'Tender Portal']),
    assignedEstimator: 'Vigneshwaran T',
    followUpDate: daysOffsetISO(2 + i),
    status: pick(['New', 'Under discussion', 'Site visit required', 'Estimation in progress', 'Quotation submitted', 'Accepted']),
    createdAt: ts,
    updatedAt: ts,
  }))

  const tenders: Tender[] = Array.from({ length: 8 }, (_, i) => ({
    id: `tnd-${i + 1}`,
    referenceNumber: `TND-2026-${String(i + 1).padStart(4, '0')}`,
    issuingOrg: `${TAMIL_NADU_CITIES[i % TAMIL_NADU_CITIES.length]} Development Authority (Demo)`,
    projectDescription: `Package ${i + 1}: ${pick(['Civic Building', 'Institutional Block', 'Industrial Shed', 'Urban Road Widening'])}`,
    tenderType: i % 2 === 0 ? 'Open Tender' : 'Limited Tender',
    estimatedValue: randInt(150, 950) * 100000,
    openingDate: daysOffsetISO(-25 + i * 2),
    submissionDeadline: daysOffsetISO(5 + i * 6),
    emdReference: `EMD-DEMO-${1000 + i}`,
    assignedEstimator: 'Vigneshwaran T',
    submittedBidAmount: i < 4 ? randInt(140, 900) * 100000 : undefined,
    status: i === 0 ? 'Awarded' : i < 4 ? 'Submitted' : i < 6 ? 'Preparing bid' : 'Under review',
    createdAt: ts,
    updatedAt: ts,
  }))

  const rateAnalysis: RateAnalysis[] = [
    { name: 'Earthwork Excavation in Ordinary Soil', cat: 'Earthwork', unit: 'cum', mat: 0, lab: 245, eqp: 165 },
    { name: 'PCC 1:4:8 Bed Concrete', cat: 'PCC', unit: 'cum', mat: 3250, lab: 620, eqp: 280 },
    { name: 'RCC M25 Columns & Beams', cat: 'RCC', unit: 'cum', mat: 5650, lab: 1180, eqp: 450 },
    { name: 'Fe550D TMT Reinforcement Fabrication', cat: 'Reinforcement', unit: 'MT', mat: 60500, lab: 8500, eqp: 1200 },
    { name: 'AAC Blockwork 200mm Thick', cat: 'Blockwork', unit: 'cum', mat: 3420, lab: 950, eqp: 120 },
    { name: 'Internal Cement Plastering 12mm (1:4)', cat: 'Plastering', unit: 'sqm', mat: 145, lab: 165, eqp: 20 },
    { name: 'Vitrified Tile Flooring 2x2 ft', cat: 'Flooring', unit: 'sqm', mat: 720, lab: 245, eqp: 45 },
    { name: 'Acrylic Interior Emulsion (2 Coats)', cat: 'Painting', unit: 'sqm', mat: 88, lab: 72, eqp: 10 },
    { name: 'Terrace APP Waterproofing', cat: 'Waterproofing', unit: 'sqm', mat: 265, lab: 115, eqp: 35 },
    { name: 'External Sand-faced Plaster 20mm', cat: 'Plastering', unit: 'sqm', mat: 195, lab: 215, eqp: 25 },
  ].map((ra, i) => {
    const base = ra.mat + ra.lab + ra.eqp
    const wastage = Math.round(ra.mat * 0.05)
    const overhead = Math.round((base + wastage) * 0.1)
    return {
      id: `ra-${i + 1}`,
      referenceNumber: `RA-${String(i + 1).padStart(4, '0')}`,
      category: ra.cat,
      description: ra.name,
      outputQty: 1,
      outputUnit: ra.unit,
      resources: [
        ...(ra.mat > 0 ? [{ id: `rar-${i}-m`, resourceType: 'Material' as const, name: 'Primary Materials (demo coeff.)', unit: ra.unit, quantity: 1, rate: ra.mat, wastagePct: 5 }] : []),
        { id: `rar-${i}-l`, resourceType: 'Labour' as const, name: 'Skilled + Unskilled Crew', unit: ra.unit, quantity: 1, rate: ra.lab, wastagePct: 0 },
        { id: `rar-${i}-e`, resourceType: 'Equipment' as const, name: 'Plant & Tools Allocation', unit: ra.unit, quantity: 1, rate: ra.eqp, wastagePct: 0 },
      ],
      overheadPct: 10,
      profitPct: 12,
      materialCost: ra.mat,
      labourCost: ra.lab,
      equipmentCost: ra.eqp,
      wastageAmount: wastage,
      overheadAmount: overhead,
      unitRate: Math.round((base + wastage + overhead) * 1.12),
      effectiveDate: daysOffsetISO(-30),
      notes: 'Configurable demonstration coefficient — not certified structural specification.',
      createdAt: ts,
      updatedAt: ts,
    }
  })

  const estimates: Estimate[] = projects.map((p, i) => {
    const directCost = Math.round(p.originalBudget * 0.8)
    const overheadAmount = Math.round(directCost * 0.08)
    const contingencyAmount = Math.round(directCost * 0.04)
    const profitAmount = Math.round((directCost + overheadAmount + contingencyAmount) * 0.12)
    const taxAmount = Math.round((directCost + overheadAmount + contingencyAmount + profitAmount) * 0.18)
    return {
      id: `est-${i + 1}`,
      referenceNumber: `EST-2026-${String(i + 1).padStart(4, '0')}`,
      clientId: p.clientId,
      projectId: p.id,
      title: `${p.name} — Detailed Cost Estimate`,
      estimateType: i % 2 === 0 ? 'Detailed estimate' : 'Item-rate estimate',
      constructionArea: p.builtUpArea,
      areaUnit: 'sqft',
      estimateDate: daysOffsetISO(-180 + i * 10),
      validUntil: daysOffsetISO(30 + i * 5),
      revision: 1,
      lines: [
        { id: `el-${i}-1`, itemCode: 'CIV-01', category: 'Foundation & Earthwork', description: 'Excavation, PCC & Footings', quantity: Math.round(p.builtUpArea * 0.06), unit: 'cum', materialRate: 3800, labourRate: 950, equipmentRate: 320, subcontractRate: 0 },
        { id: `el-${i}-2`, itemCode: 'STR-02', category: 'RCC Superstructure', description: 'Columns, Beams & Slabs (M25)', quantity: Math.round(p.builtUpArea * 0.09), unit: 'cum', materialRate: 5600, labourRate: 1200, equipmentRate: 450, subcontractRate: 0 },
        { id: `el-${i}-3`, itemCode: 'FIN-03', category: 'Masonry & Finishing', description: 'Blockwork, Plastering, Tiles & Paint', quantity: p.builtUpArea, unit: 'sqft', materialRate: 420, labourRate: 195, equipmentRate: 25, subcontractRate: 110 },
      ],
      overheadPct: 8,
      contingencyPct: 4,
      profitMarkupPct: 12,
      taxPct: 18,
      directCost,
      overheadAmount,
      contingencyAmount,
      profitAmount,
      taxAmount,
      totalEstimate: directCost + overheadAmount + contingencyAmount + profitAmount + taxAmount,
      status: i < 9 ? 'Accepted' : i < 11 ? 'Approved' : 'Under review',
      createdAt: ts,
      updatedAt: ts,
    }
  })

  const quotations: Quotation[] = projects.map((p, i) => {
    const base = Math.round(p.originalContractValue / 1.18)
    const tax = p.originalContractValue - base
    return {
      id: `qt-${i + 1}`,
      referenceNumber: `QT-2026-${String(i + 1).padStart(4, '0')}`,
      clientId: p.clientId,
      projectId: p.id,
      estimateId: estimates[i].id,
      title: `Proposal for ${p.name}`,
      quotationDate: daysOffsetISO(-160 + i * 8),
      validUntil: daysOffsetISO(25 + i * 3),
      baseAmount: base,
      discountAmount: 0,
      taxPct: 18,
      taxAmount: tax,
      totalValue: p.originalContractValue,
      completionDurationDays: 360,
      paymentTerms: '10% advance, balance via monthly RA bills',
      status: i < 10 ? 'Accepted' : i === 10 ? 'Issued' : 'Draft',
      createdAt: ts,
      updatedAt: ts,
    }
  })

  const contracts: Contract[] = projects.map((p, i) => ({
    id: `ctr-${i + 1}`,
    referenceNumber: `CTR-2026-${String(i + 1).padStart(4, '0')}`,
    projectId: p.id,
    clientId: p.clientId,
    quotationId: quotations[i].id,
    contractType: p.contractType,
    contractDate: p.contractDate,
    originalValue: p.originalContractValue,
    startDate: p.plannedStartDate,
    completionDate: p.plannedCompletionDate,
    advanceTerms: '10% mobilization advance recovered pro-rata',
    retentionPct: p.retentionPercentage,
    defectLiabilityMonths: 12,
    paymentTerms: p.paymentTerms,
    status: p.status === 'Completed' || p.status === 'Handed over' ? 'Completed' : 'Active',
    createdAt: ts,
    updatedAt: ts,
  }))

  // 9. BOQ Items (10 per project = 120 items)
  const boqTemplates = [
    ['Earthwork', 'EW-101', 'Excavation in ordinary soil for foundations', 'cum', 420],
    ['Foundation', 'FD-102', 'PCC 1:4:8 leveling course below footings', 'cum', 4650],
    ['RCC Structure', 'RC-201', 'RCC M25 concrete in footings, columns & beams', 'cum', 7450],
    ['Reinforcement', 'RF-202', 'Supply, cutting & bending Fe550D TMT steel', 'MT', 74500],
    ['Masonry', 'MS-301', 'AAC Block masonry 200mm in CM 1:4', 'cum', 4950],
    ['Plastering', 'PL-401', 'Internal cement plastering 12mm thick', 'sqm', 390],
    ['Flooring', 'FL-501', 'Vitrified tile flooring 600x600mm', 'sqm', 1120],
    ['MEP', 'MP-601', 'Concealed electrical conduiting & wiring', 'sqft', 185],
    ['Waterproofing', 'WP-701', 'Terrace APP membrane waterproofing', 'sqm', 440],
    ['Painting', 'PT-801', 'Two coats acrylic emulsion over primer', 'sqm', 195],
  ] as const

  const boqItems: BOQItem[] = []
  let boqIdx = 1
  projects.forEach((p, pi) => {
    const scale = p.builtUpArea / 25000
    boqTemplates.forEach(([sec, code, desc, unit, rate], ti) => {
      const origQty = roundQty((unit === 'sqft' ? p.builtUpArea : unit === 'MT' ? 95 * scale : unit === 'sqm' ? 1400 * scale : 420 * scale), 1)
      const execQty = roundQty(origQty * (p.actualProgress / 100), 1)
      const certQty = roundQty(execQty * 0.92, 1)
      const billedQty = roundQty(certQty * 0.85, 1)
      boqItems.push({
        id: `boq-${boqIdx}`,
        referenceNumber: `BOQ-2026-${String(boqIdx).padStart(4, '0')}`,
        projectId: p.id,
        section: sec,
        wbsCode: `${ti + 1}.0`,
        itemCode: `${code}`,
        description: desc,
        unit,
        originalQty: origQty,
        revisedQty: origQty,
        unitRate: rate,
        costRate: Math.round(rate * 0.82),
        contractAmount: fromPaise(Math.round(toPaise(rate) * origQty)),
        executedQty: execQty,
        certifiedQty: certQty,
        billedQty,
        status: pi === 11 ? 'Draft' : 'Approved',
        createdAt: ts,
        updatedAt: ts,
      })
      boqIdx++
    })
  })

  // 10. WBS Nodes & Schedule Activities & Milestones
  const wbsTemplates = [
    ['1', null, 'Pre-construction & Mobilization', 8],
    ['1.1', '1', 'Site Survey & Clearance', 4],
    ['1.2', '1', 'Site Office & Mobilization', 4],
    ['2', null, 'Foundation & Substructure', 18],
    ['2.1', '2', 'Excavation & Dewatering', 6],
    ['2.2', '2', 'PCC & Footing Reinforcement', 6],
    ['2.3', '2', 'Footing Concrete & Backfilling', 6],
    ['3', null, 'Superstructure (RCC Frame)', 30],
    ['3.1', '3', 'Columns & Shear Walls', 10],
    ['3.2', '3', 'Beams & Floor Slabs', 15],
    ['3.3', '3', 'Staircase & OHT', 5],
    ['4', null, 'Masonry & Plastering', 16],
    ['5', null, 'MEP Works (Elec & Plumbing)', 12],
    ['6', null, 'Finishing, Flooring & Paint', 12],
    ['7', null, 'Testing & Handover', 4],
  ] as const

  const wbsNodes: WBSNode[] = []
  const scheduleActivities: ScheduleActivity[] = []
  const milestones: Milestone[] = []
  let actIdx = 1
  let msIdx = 1

  projects.forEach((p, pi) => {
    const idMap = new Map<string, string>()
    wbsTemplates.forEach(([code, parentCode, name, weight], wi) => {
      const id = `wbs-${pi + 1}-${wi + 1}`
      idMap.set(code, id)
      const prog = Math.min(100, Math.max(0, Math.round(p.actualProgress * (1.25 - wi * 0.05))))
      wbsNodes.push({
        id,
        projectId: p.id,
        parentId: parentCode ? idMap.get(parentCode) ?? null : null,
        code,
        name,
        responsibleEngineer: p.siteEngineer,
        plannedStart: daysOffsetISO(wi * 12 - 140),
        plannedFinish: daysOffsetISO(wi * 12 - 105),
        budgetAllocation: Math.round(p.originalBudget * (weight / 100)),
        progressWeight: weight,
        progress: prog,
        status: prog >= 100 ? 'Completed' : prog > 0 ? 'In progress' : 'Not started',
        createdAt: ts,
        updatedAt: ts,
      })
    })

    // 10 linked schedule activities per project for Gantt chart
    const stageNames = [
      'Site Survey & Mobilization',
      'Foundation Excavation',
      'PCC & Footing Concrete',
      'Plinth Beam & Backfill',
      'Ground Floor Columns & Slab',
      'Typical Floor RCC Works',
      'External & Internal Masonry',
      'MEP First Fix (Conduits/Pipes)',
      'Plastering, Flooring & Paint',
      'Final Inspection & Handover',
    ]
    let cursor = -120 + (pi % 4) * 15
    let prevActId: string | null = null
    stageNames.forEach((name, si) => {
      const dur = randInt(16, 34)
      const id = `act-${actIdx}`
      const start = daysOffsetISO(cursor)
      const finish = daysOffsetISO(cursor + dur)
      const baseStart = daysOffsetISO(cursor - (p.scheduleStatus === 'Delayed' ? 10 : 0))
      const baseFinish = daysOffsetISO(cursor + dur - (p.scheduleStatus === 'Delayed' ? 10 : 0))
      const prog = si < Math.floor(p.actualProgress / 10) ? 100 : si === Math.floor(p.actualProgress / 10) ? (p.actualProgress % 10) * 10 : 0
      scheduleActivities.push({
        id,
        referenceNumber: `ACT-${String(actIdx).padStart(4, '0')}`,
        projectId: p.id,
        wbsCode: `${si + 1}.0`,
        name,
        assignedEngineer: p.siteEngineer,
        plannedStart: start,
        plannedFinish: finish,
        baselineStart: baseStart,
        baselineFinish: baseFinish,
        durationDays: dur,
        dependencies: prevActId ? [{ predecessorId: prevActId, type: 'FS', lagDays: 0 }] : [],
        progressWeight: 10,
        plannedProgress: Math.min(100, Math.max(0, Math.round(p.plannedProgress - (si - 4) * 8))),
        actualProgress: prog,
        priority: si === 2 || si === 5 ? 'Critical' : 'Medium',
        status: prog >= 100 ? 'Completed' : prog > 0 ? (p.scheduleStatus === 'Delayed' ? 'Delayed' : 'In progress') : 'Not started',
        createdAt: ts,
        updatedAt: ts,
      })
      prevActId = id
      cursor += Math.round(dur * 0.72)
      actIdx++
    })

    // 5 Milestones per project
    const msDefs = [
      ['Site Mobilization Complete', 5, -95],
      ['Foundation & Plinth Complete', 15, -45],
      ['Structural Frame Complete', 30, 15],
      ['Masonry & MEP Complete', 25, 65],
      ['Final Inspection & Handover', 25, 115],
    ] as const
    msDefs.forEach(([mName, pct, offset], mi) => {
      const done = p.actualProgress >= (mi + 1) * 20
      milestones.push({
        id: `ms-${msIdx}`,
        referenceNumber: `MS-2026-${String(msIdx).padStart(4, '0')}`,
        projectId: p.id,
        name: mName,
        plannedDate: daysOffsetISO(offset),
        actualDate: done ? daysOffsetISO(offset - 2) : undefined,
        responsiblePerson: p.projectManager,
        billingPercentage: pct,
        billingAmount: Math.round(p.originalContractValue * (pct / 100)),
        status: done ? 'Completed' : offset < 0 ? 'Overdue' : offset < 15 ? 'Due' : 'Upcoming',
        createdAt: ts,
        updatedAt: ts,
      })
      msIdx++
    })
  })

  // 11. Site Operations: DPRs, Measurements, Site Diary, Instructions, Issues, RFIs, Photos
  const dailyProgress: DailyProgressReport[] = []
  let dprIdx = 1
  projects.slice(0, 10).forEach((p) => {
    const pSite = sites.find((s) => s.projectId === p.id) ?? sites[0]
    for (let d = 0; d < 6; d++) {
      dailyProgress.push({
        id: `dpr-${dprIdx}`,
        referenceNumber: `DPR-2026-${String(dprIdx).padStart(4, '0')}`,
        projectId: p.id,
        siteId: pSite.id,
        reportDate: daysOffsetISO(-d * 3),
        engineerName: p.siteEngineer,
        shift: 'Day',
        weather: pick(WEATHER_OPTIONS),
        workingHours: 9,
        labourCount: randInt(24, 58),
        activitiesSummary: pick(['Column shuttering & concreting', 'AAC block masonry on 3rd floor', 'Slab rebar tying & conduit placement', 'Internal plastering Wing A', 'Flooring vitrified tiles']),
        executedQtySummary: `${randInt(18, 65)} sqm / ${randInt(4, 18)} cum`,
        materialsConsumedSummary: `Cement ${randInt(40, 110)} bags, Steel ${randInt(1, 3)} MT, Sand ${randInt(120, 260)} cft`,
        equipmentUsedSummary: 'Concrete mixer, needle vibrator, bar bending machine',
        progressPct: Math.min(100, Math.max(5, p.actualProgress - d)),
        status: d === 0 ? 'Submitted' : d === 1 ? 'Draft' : 'Approved',
        createdAt: ts,
        updatedAt: ts,
      })
      dprIdx++
    }
  })

  const measurements: MeasurementRecord[] = boqItems.slice(0, 60).map((b, i) => ({
    id: `mb-${i + 1}`,
    referenceNumber: `MB-2026-${String(i + 1).padStart(4, '0')}`,
    projectId: b.projectId,
    boqItemId: b.id,
    boqItemCode: b.itemCode,
    boqDescription: b.description,
    measurementDate: daysOffsetISO(-30 + (i % 25)),
    location: `Block A — Level ${(i % 5) + 1}`,
    method: b.unit === 'cum' ? 'Volume' : b.unit === 'sqm' || b.unit === 'sqft' ? 'Area' : b.unit === 'MT' ? 'Weight' : 'Manual',
    nos: 1,
    length: b.unit === 'cum' ? 8 : 12,
    breadth: b.unit === 'cum' ? 4 : b.unit === 'sqm' ? 6 : 1,
    height: b.unit === 'cum' ? 0.6 : 1,
    deductions: 0,
    netQty: roundQty(Math.max(1, b.executedQty * 0.25), 2),
    unit: b.unit,
    billedQty: i % 3 === 0 ? 0 : roundQty(Math.max(1, b.executedQty * 0.15), 2),
    recordedBy: PERSON_NAMES[5 + (i % 4)],
    certifiedBy: i % 4 === 0 ? undefined : 'Priya Dharshini',
    status: i % 4 === 0 ? 'Submitted' : i % 3 === 0 ? 'Certified' : 'Billed',
    createdAt: ts,
    updatedAt: ts,
  }))

  const siteDiaries: SiteDiary[] = projects.slice(0, 8).map((p, i) => ({
    id: `sd-${i + 1}`,
    projectId: p.id,
    date: daysOffsetISO(-i),
    engineerName: p.siteEngineer,
    weather: pick(WEATHER_OPTIONS),
    activities: 'Routine structural & masonry progress. Rebar checked before pour.',
    visitors: i % 2 === 0 ? 'Client representative & Structural consultant' : 'Internal QC Engineer',
    deliveries: 'OPC Cement 250 bags, M-Sand 2 loads',
    createdAt: ts,
    updatedAt: ts,
  }))

  const siteInstructions: SiteInstruction[] = Array.from({ length: 18 }, (_, i) => {
    const p = projects[i % projects.length]
    return {
      id: `si-${i + 1}`,
      referenceNumber: `SI-2026-${String(i + 1).padStart(4, '0')}`,
      projectId: p.id,
      issuedBy: p.projectManager,
      issuedTo: p.siteEngineer,
      instructionDate: daysOffsetISO(-20 + i),
      subject: pick(['Provide extra cover blocks for columns', 'Revise electrical DB height in Flat 302', 'Cure vertical masonry wall twice daily', 'Clear debris before safety walkthrough']),
      details: 'Follow revised IFC drawing and submit photo evidence upon closure.',
      priority: pick(['Medium', 'High', 'Critical']),
      dueDate: daysOffsetISO(3 + i),
      status: pick(['Issued', 'Acknowledged', 'In progress', 'Completed']),
      createdAt: ts,
      updatedAt: ts,
    }
  })

  const siteIssues: SiteIssue[] = Array.from({ length: 16 }, (_, i) => {
    const p = projects[i % projects.length]
    return {
      id: `iss-${i + 1}`,
      referenceNumber: `ISS-2026-${String(i + 1).padStart(4, '0')}`,
      projectId: p.id,
      category: pick(['Material Delay', 'Weather', 'Utility Clash', 'Equipment', 'Drawing Clarity']),
      title: pick(['TMT 16mm delivery delayed by 2 days', 'Power shutdown affected mixer work', 'Beam sleeve clash with plumbing riser', 'Dewatering pump seal replacement needed']),
      description: 'Logged by site engineer for PM resolution and tracking.',
      reportedBy: p.siteEngineer,
      assignedTo: p.projectManager,
      priority: pick(['Low', 'Medium', 'High', 'Critical']),
      raisedDate: daysOffsetISO(-12 + i),
      dueDate: daysOffsetISO(2 + i),
      status: i < 6 ? 'Open' : i < 11 ? 'In progress' : 'Resolved',
      createdAt: ts,
      updatedAt: ts,
    }
  })

  const rfis: RFI[] = Array.from({ length: 16 }, (_, i) => {
    const p = projects[i % projects.length]
    return {
      id: `rfi-${i + 1}`,
      referenceNumber: `RFI-2026-${String(i + 1).padStart(4, '0')}`,
      projectId: p.id,
      subject: pick(['Clarification on balcony railing fixing detail', 'Confirmation of lobby granite shade', 'Sleeve size for fire riser at podium', 'Foundation depth near north boundary wall']),
      question: 'Please confirm specification and issue updated sketch prior to execution.',
      relatedDrawing: `STR-${101 + i}`,
      raisedBy: p.siteEngineer,
      assignedTo: 'Deepak Raj',
      raisedDate: daysOffsetISO(-18 + i),
      dueDate: daysOffsetISO(-2 + i),
      priority: pick(['Medium', 'High']),
      status: i < 5 ? 'Open' : i < 10 ? 'Responded' : 'Closed',
      response: i >= 5 ? 'Updated detail issued via revision note; proceed as marked.' : undefined,
      createdAt: ts,
      updatedAt: ts,
    }
  })

  const photoColors = ['#172B42', '#304B63', '#B45309', '#1E3A5F', '#475569', '#0F4C5C']
  const sitePhotos: SitePhotograph[] = Array.from({ length: 12 }, (_, i) => ({
    id: `ph-${i + 1}`,
    projectId: projects[i % projects.length].id,
    photoDate: daysOffsetISO(-i * 3),
    category: pick(['Foundation', 'Structural work', 'Masonry', 'MEP', 'Finishing', 'Quality inspection']),
    location: `Block A — Floor ${(i % 5) + 1}`,
    caption: `${projects[i % projects.length].name} — stage inspection record #${i + 1}`,
    uploadedBy: projects[i % projects.length].siteEngineer,
    accentColor: photoColors[i % photoColors.length],
    createdAt: ts,
    updatedAt: ts,
  }))

  // 12. Procurement & Inventory (reconciled ledger!)
  const requisitions: PurchaseRequisition[] = Array.from({ length: 24 }, (_, i) => {
    const p = projects[i % projects.length]
    const mat = materials[i % materials.length]
    const qty = mat.baseUnit === 'MT' ? randInt(5, 18) : mat.baseUnit === 'bags' ? randInt(150, 500) : randInt(100, 400)
    return {
      id: `pr-${i + 1}`,
      referenceNumber: `PR-2026-${String(i + 1).padStart(4, '0')}`,
      projectId: p.id,
      requestedBy: p.siteEngineer,
      requestDate: daysOffsetISO(-28 + i),
      requiredDate: daysOffsetISO(-10 + i),
      priority: i % 4 === 0 ? 'High' : 'Medium',
      lines: [{ materialId: mat.id, materialName: mat.name, unit: mat.baseUnit, requiredQty: qty, availableStock: randInt(10, 80), requestedQty: qty, estimatedRate: mat.standardRate }],
      estimatedAmount: Math.round(qty * mat.standardRate),
      status: i < 6 ? 'Submitted' : i < 12 ? 'Approved' : 'Fully ordered',
      createdAt: ts,
      updatedAt: ts,
    }
  })

  const rfqs: RFQ[] = Array.from({ length: 10 }, (_, i) => ({
    id: `rfq-${i + 1}`,
    referenceNumber: `RFQ-2026-${String(i + 1).padStart(4, '0')}`,
    projectId: projects[i % projects.length].id,
    requisitionId: requisitions[i].id,
    title: `RFQ for ${materials[i % materials.length].name}`,
    supplierIds: [suppliers[i % 10].id, suppliers[(i + 1) % 10].id, suppliers[(i + 2) % 10].id],
    issueDate: daysOffsetISO(-20 + i),
    deadlineDate: daysOffsetISO(-5 + i),
    estimatedValue: requisitions[i].estimatedAmount,
    status: i < 4 ? 'Quotes received' : i < 7 ? 'Evaluated' : 'Awarded',
    createdAt: ts,
    updatedAt: ts,
  }))

  const supplierQuotations: SupplierQuotation[] = rfqs.slice(0, 6).flatMap((r, ri) =>
    [0, 1, 2].map((si) => {
      const sup = suppliers[(ri + si) % suppliers.length]
      const base = Math.round(r.estimatedValue * (0.94 + si * 0.04))
      const tax = Math.round(base * 0.18)
      const freight = 4500 + si * 1500
      return {
        id: `sq-${ri}-${si}`,
        referenceNumber: `SQ-2026-${String(ri * 3 + si + 1).padStart(4, '0')}`,
        rfqId: r.id,
        supplierId: sup.id,
        projectId: r.projectId,
        materialSummary: r.title.replace('RFQ for ', ''),
        quotationDate: daysOffsetISO(-15 + ri),
        validUntil: daysOffsetISO(15 + ri),
        baseAmount: base,
        discountAmount: si === 0 ? Math.round(base * 0.02) : 0,
        taxAmount: tax,
        freightAmount: freight,
        totalLandedCost: base - (si === 0 ? Math.round(base * 0.02) : 0) + tax + freight,
        leadTimeDays: 3 + si * 2,
        paymentTerms: sup.paymentTerms,
        selected: si === 0,
        selectionReason: si === 0 ? 'Lowest total landed cost with acceptable lead time' : undefined,
        status: si === 0 ? 'Selected' : 'Under comparison',
        createdAt: ts,
        updatedAt: ts,
      }
    })
  )

  const purchaseOrders: PurchaseOrder[] = Array.from({ length: 30 }, (_, i) => {
    const p = projects[i % projects.length]
    const sup = suppliers[i % suppliers.length]
    const mat = materials[i % materials.length]
    const qty = mat.baseUnit === 'MT' ? randInt(6, 20) : mat.baseUnit === 'bags' ? randInt(200, 600) : randInt(120, 450)
    const sub = Math.round(qty * mat.standardRate)
    const tax = Math.round(sub * 0.18)
    const freight = 3500
    const receivedQty = i < 18 ? qty : i < 24 ? Math.round(qty * 0.5) : 0
    return {
      id: `po-${i + 1}`,
      referenceNumber: `PO-2026-${String(i + 1).padStart(4, '0')}`,
      supplierId: sup.id,
      projectId: p.id,
      siteId: sites.find((s) => s.projectId === p.id)?.id,
      orderDate: daysOffsetISO(-60 + i * 2),
      expectedDeliveryDate: daysOffsetISO(-45 + i * 2),
      lines: [{ materialId: mat.id, materialName: mat.name, unit: mat.baseUnit, orderedQty: qty, receivedQty, unitRate: mat.standardRate, discountPct: 0, taxPct: 18 }],
      subtotal: sub,
      discountAmount: 0,
      taxAmount: tax,
      freightAmount: freight,
      totalAmount: sub + tax + freight,
      paymentTerms: sup.paymentTerms,
      paymentStatus: i < 14 ? 'Paid' : i < 22 ? 'Partially paid' : 'Unpaid',
      status: i < 18 ? 'Fully received' : i < 24 ? 'Partially received' : i < 27 ? 'Approved' : 'Pending approval',
      createdAt: ts,
      updatedAt: ts,
    }
  })

  const goodsReceipts: GoodsReceipt[] = purchaseOrders.slice(0, 22).map((po, i) => {
    const line = po.lines[0]
    const acc = line.receivedQty || Math.round(line.orderedQty * 0.6)
    return {
      id: `grn-${i + 1}`,
      referenceNumber: `GRN-2026-${String(i + 1).padStart(4, '0')}`,
      poId: po.id,
      poNumber: po.referenceNumber,
      supplierId: po.supplierId,
      projectId: po.projectId,
      siteId: po.siteId ?? sites[0].id,
      receiptDate: daysOffsetISO(-40 + i * 2),
      challanNumber: `DC-${4400 + i}`,
      vehicleNumber: `TN-30-AB-${1200 + i}`,
      receivedBy: 'Selvakumar M',
      lines: [{ materialId: line.materialId, materialName: line.materialName, unit: line.unit, orderedQty: line.orderedQty, receivedQty: acc, acceptedQty: acc, rejectedQty: 0, unitRate: line.unitRate, batchNo: `B26-${i + 1}` }],
      totalAcceptedValue: fromPaise(Math.round(toPaise(line.unitRate) * acc)),
      postedToStock: i < 19,
      status: i < 19 ? 'Posted' : 'Pending inspection',
      createdAt: ts,
      updatedAt: ts,
    }
  })

  // Balanced Stock Ledger: Opening + Posted GRNs - Issues
  const stockTransactions: StockTransaction[] = []
  let stkIdx = 1
  // Seed opening balances so inventory shows realistic positive stock & a few low-stock alerts
  materials.forEach((m, mi) => {
    const p = projects[mi % 6]
    const site = sites.find((s) => s.projectId === p.id) ?? sites[0]
    const openQty = mi % 7 === 0 ? Math.max(2, Math.round(m.reorderLevel * 0.55)) : Math.round(m.reorderLevel * 1.8)
    stockTransactions.push({
      id: `stk-${stkIdx}`,
      referenceNumber: `STK-2026-${String(stkIdx).padStart(4, '0')}`,
      materialId: m.id,
      projectId: p.id,
      siteId: site.id,
      txnType: 'OPENING',
      txnDate: daysOffsetISO(-90),
      quantity: openQty,
      unitCost: m.standardRate,
      totalValue: fromPaise(Math.round(toPaise(m.standardRate) * openQty)),
      sourceRef: 'OPENING-BAL',
      remarks: 'Opening site inventory balance',
      createdAt: ts,
      updatedAt: ts,
    })
    stkIdx++
  })
  goodsReceipts.filter((g) => g.postedToStock).forEach((grn) => {
    const l = grn.lines[0]
    stockTransactions.push({
      id: `stk-${stkIdx}`,
      referenceNumber: `STK-2026-${String(stkIdx).padStart(4, '0')}`,
      materialId: l.materialId,
      projectId: grn.projectId,
      siteId: grn.siteId,
      txnType: 'GRN_IN',
      txnDate: grn.receiptDate,
      quantity: l.acceptedQty,
      unitCost: l.unitRate,
      totalValue: fromPaise(Math.round(toPaise(l.unitRate) * l.acceptedQty)),
      sourceRef: grn.referenceNumber,
      remarks: `GRN ${grn.referenceNumber}`,
      createdAt: ts,
      updatedAt: ts,
    })
    stkIdx++
  })

  const materialIssues: MaterialIssue[] = goodsReceipts.filter((g) => g.postedToStock).slice(0, 14).map((g, i) => {
    const l = g.lines[0]
    const issued = roundQty(l.acceptedQty * 0.45, 1)
    const consumed = roundQty(issued * 0.88, 1)
    const wastage = roundQty(issued * 0.04, 1)
    stockTransactions.push({
      id: `stk-${stkIdx}`,
      referenceNumber: `STK-2026-${String(stkIdx).padStart(4, '0')}`,
      materialId: l.materialId,
      projectId: g.projectId,
      siteId: g.siteId,
      txnType: 'ISSUE_OUT',
      txnDate: daysOffsetISO(-18 + i),
      quantity: issued,
      unitCost: l.unitRate,
      totalValue: fromPaise(Math.round(toPaise(l.unitRate) * issued)),
      sourceRef: `MI-2026-${String(i + 1).padStart(4, '0')}`,
      remarks: `Issued to site crew`,
      createdAt: ts,
      updatedAt: ts,
    })
    stkIdx++
    return {
      id: `mi-${i + 1}`,
      referenceNumber: `MI-2026-${String(i + 1).padStart(4, '0')}`,
      projectId: g.projectId,
      siteId: g.siteId,
      materialId: l.materialId,
      materialName: l.materialName,
      unit: l.unit,
      requestedQty: issued,
      issuedQty: issued,
      consumedQty: consumed,
      returnedQty: 0,
      wastageQty: wastage,
      unitCost: l.unitRate,
      issueDate: daysOffsetISO(-18 + i),
      issuedTo: PERSON_NAMES[5 + (i % 5)],
      activityRef: `RCC / Masonry Work`,
      status: 'Posted',
      createdAt: ts,
      updatedAt: ts,
    }
  })

  const stockTransfers: StockTransfer[] = Array.from({ length: 6 }, (_, i) => ({
    id: `st-${i + 1}`,
    referenceNumber: `ST-2026-${String(i + 1).padStart(4, '0')}`,
    materialId: materials[i].id,
    materialName: materials[i].name,
    fromProjectId: projects[i].id,
    fromSiteId: sites[i].id,
    toProjectId: projects[(i + 1) % projects.length].id,
    toSiteId: sites[(i + 1) % sites.length].id,
    quantity: i < 2 ? 25 : 40,
    unit: materials[i].baseUnit,
    unitCost: materials[i].standardRate,
    transferDate: daysOffsetISO(-10 + i),
    requestedBy: 'Selvakumar M',
    status: i < 2 ? 'Received' : i < 4 ? 'In transit' : 'Pending approval',
    createdAt: ts,
    updatedAt: ts,
  }))

  const stockAdjustments: StockAdjustment[] = Array.from({ length: 5 }, (_, i) => ({
    id: `adj-${i + 1}`,
    referenceNumber: `ADJ-2026-${String(i + 1).padStart(4, '0')}`,
    projectId: projects[i].id,
    siteId: sites[i].id,
    materialId: materials[i].id,
    materialName: materials[i].name,
    systemQty: 120,
    physicalQty: i % 2 === 0 ? 117 : 122,
    differenceQty: i % 2 === 0 ? -3 : 2,
    unitCost: materials[i].standardRate,
    reason: i % 2 === 0 ? 'Physical count correction' : 'Opening balance correction',
    adjustmentDate: daysOffsetISO(-8 + i),
    approvedBy: i < 3 ? 'Aravind Subramanian' : undefined,
    status: i < 3 ? 'Approved' : 'Pending approval',
    createdAt: ts,
    updatedAt: ts,
  }))

  // 13. Workforce: Employees, Contractors, Labour, Groups, Attendance, Payroll
  const designations = [
    'Project manager', 'Construction manager', 'Civil engineer', 'Site engineer',
    'Planning engineer', 'Quantity surveyor', 'Site supervisor', 'Storekeeper',
    'Procurement executive', 'Accountant', 'Safety officer', 'Quality engineer',
  ]
  const employees: Employee[] = Array.from({ length: 24 }, (_, i) => ({
    id: `emp-${i + 1}`,
    referenceNumber: `EMP-${String(i + 1).padStart(4, '0')}`,
    fullName: PERSON_NAMES[i % PERSON_NAMES.length],
    designation: designations[i % designations.length],
    department: i < 8 ? 'Operations' : i < 14 ? 'Engineering' : i < 19 ? 'Commercial' : 'Support',
    employmentType: 'Full-time',
    branchId: branches[i % 3].id,
    projectId: projects[i % projects.length].id,
    mobile: `9840${String(300000 + i * 1911).slice(-6)}`,
    email: `emp${i + 1}@leoconstruction.demo`,
    joiningDate: daysOffsetISO(-randInt(90, 900)),
    monthlySalary: randInt(28, 125) * 1000,
    status: i === 23 ? 'On leave' : 'Active',
    createdAt: ts,
    updatedAt: ts,
  }))

  const contractors: Contractor[] = Array.from({ length: 14 }, (_, i) => ({
    id: `con-${i + 1}`,
    referenceNumber: `CON-${String(i + 1).padStart(4, '0')}`,
    name: `${TAMIL_NADU_CITIES[i % TAMIL_NADU_CITIES.length]} ${['Civil Works', 'Electricals', 'Plumbing', 'Shuttering', 'Flooring', 'Painting'][i % 6]}`,
    companyName: `Sri Murugan ${['Contractors', 'Infra Works', 'Sub-Contractors'][i % 3]}`,
    contractorType: i % 2 === 0 ? 'Civil contractor' : 'Subcontractor',
    tradeCategory: ['Civil', 'Electrical', 'Plumbing', 'Bar Bending', 'Flooring', 'Painting'][i % 6],
    contactPerson: PERSON_NAMES[(i + 12) % PERSON_NAMES.length],
    mobile: `9789${String(400000 + i * 1234).slice(-6)}`,
    email: `contractor${i + 1}@demo-work.in`,
    gstin: `33AABCF${3000 + i}G1Z${i % 9}`,
    paymentTerms: 'Monthly RA billing, 5% retention',
    retentionPct: 5,
    rating: roundQty(3.7 + rng() * 1.2, 1),
    status: 'Active',
    createdAt: ts,
    updatedAt: ts,
  }))

  const labourGroups: LabourGroup[] = Array.from({ length: 8 }, (_, i) => ({
    id: `lg-${i + 1}`,
    name: `Gang ${i + 1} — ${LABOUR_CATEGORIES[i % LABOUR_CATEGORIES.length]}s`,
    leaderName: PERSON_NAMES[(i + 20) % PERSON_NAMES.length],
    contractorId: contractors[i % contractors.length].id,
    projectId: projects[i % projects.length].id,
    workCategory: LABOUR_CATEGORIES[i % LABOUR_CATEGORIES.length],
    memberCount: randInt(8, 22),
    status: 'Active',
    createdAt: ts,
    updatedAt: ts,
  }))

  const labourWorkers: LabourWorker[] = Array.from({ length: 50 }, (_, i) => ({
    id: `lab-${i + 1}`,
    referenceNumber: `LAB-${String(i + 1).padStart(4, '0')}`,
    name: `${PERSON_NAMES[(i + 14) % PERSON_NAMES.length]} ${i + 1}`,
    mobile: `9600${String(500000 + i * 873).slice(-6)}`,
    category: LABOUR_CATEGORIES[i % LABOUR_CATEGORIES.length],
    skillLevel: i % 3 === 0 ? 'Skilled' : i % 3 === 1 ? 'Semi-skilled' : 'Unskilled',
    contractorId: contractors[i % contractors.length].id,
    labourGroupId: labourGroups[i % labourGroups.length].id,
    projectId: projects[i % projects.length].id,
    wageType: 'Daily wage',
    dailyWage: i % 3 === 0 ? 850 : i % 3 === 1 ? 680 : 520,
    overtimeRate: i % 3 === 0 ? 130 : 95,
    safetyInducted: i % 6 !== 0,
    status: 'Active',
    createdAt: ts,
    updatedAt: ts,
  }))

  const attendance: AttendanceRecord[] = []
  let attIdx = 1
  for (let d = 0; d < 7; d++) {
    const dt = daysOffsetISO(-d)
    labourWorkers.slice(0, 35).forEach((w, wi) => {
      const absent = (wi + d) % 11 === 0
      attendance.push({
        id: `att-${attIdx++}`,
        personType: 'Labour',
        personId: w.id,
        personName: w.name,
        projectId: w.projectId ?? projects[0].id,
        date: dt,
        shift: 'Day',
        checkIn: absent ? '' : '08:00',
        checkOut: absent ? '' : '17:30',
        regularHours: absent ? 0 : 8,
        overtimeHours: !absent && (wi + d) % 4 === 0 ? 2 : 0,
        status: absent ? 'Absent' : (wi + d) % 9 === 0 ? 'Half day' : 'Present',
        approvalStatus: d === 0 ? 'Submitted' : 'Approved',
        createdAt: ts,
        updatedAt: ts,
      })
    })
  }

  const payroll: PayrollRecord[] = [
    ...employees.slice(0, 12).map((e, i) => ({
      id: `payr-emp-${i + 1}`,
      referenceNumber: `PAYR-2026-${String(i + 1).padStart(4, '0')}`,
      personType: 'Employee' as const,
      personId: e.id,
      personName: e.fullName,
      period: 'Nov 2026',
      payableDays: 26,
      regularEarnings: e.monthlySalary,
      overtimeEarnings: 0,
      allowances: Math.round(e.monthlySalary * 0.12),
      deductions: Math.round(e.monthlySalary * 0.06),
      advanceRecovery: i % 4 === 0 ? 5000 : 0,
      netPayable: Math.round(e.monthlySalary * 1.06) - (i % 4 === 0 ? 5000 : 0),
      paidAmount: i < 8 ? Math.round(e.monthlySalary * 1.06) - (i % 4 === 0 ? 5000 : 0) : 0,
      status: i < 8 ? ('Paid' as const) : ('Approved' as const),
      createdAt: ts,
      updatedAt: ts,
    })),
    ...labourWorkers.slice(0, 16).map((w, i) => {
      const reg = w.dailyWage * 6
      const ot = w.overtimeRate * (i % 4) * 2
      const adv = i % 3 === 0 ? 500 : 0
      const net = reg + ot - adv
      return {
        id: `payr-lab-${i + 1}`,
        referenceNumber: `WAGE-2026-${String(i + 1).padStart(4, '0')}`,
        personType: 'Labour' as const,
        personId: w.id,
        personName: w.name,
        period: 'Week 49, 2026',
        payableDays: 6,
        regularEarnings: reg,
        overtimeEarnings: ot,
        allowances: 0,
        deductions: 0,
        advanceRecovery: adv,
        netPayable: net,
        paidAmount: i < 10 ? net : 0,
        status: i < 10 ? ('Paid' as const) : ('Calculated' as const),
        createdAt: ts,
        updatedAt: ts,
      }
    }),
  ]

  // 14. Work Orders & Contractor Bills
  const workOrders: WorkOrder[] = Array.from({ length: 20 }, (_, i) => {
    const p = projects[i % projects.length]
    const c = contractors[i % contractors.length]
    const val = randInt(12, 85) * 100000
    const exec = Math.round(val * (p.actualProgress / 100))
    return {
      id: `wo-${i + 1}`,
      referenceNumber: `WO-2026-${String(i + 1).padStart(4, '0')}`,
      contractorId: c.id,
      projectId: p.id,
      workCategory: c.tradeCategory,
      description: `${c.tradeCategory} package for ${p.name}`,
      orderValue: val,
      executedValue: exec,
      certifiedValue: Math.round(exec * 0.9),
      billedValue: Math.round(exec * 0.78),
      retentionPct: 5,
      startDate: p.plannedStartDate,
      completionDate: p.plannedCompletionDate,
      status: p.status === 'Completed' ? 'Completed' : 'In progress',
      createdAt: ts,
      updatedAt: ts,
    }
  })

  const contractorBills: ContractorBill[] = workOrders.slice(0, 16).map((wo, i) => {
    const gross = Math.max(150000, Math.round(wo.billedValue * 0.45))
    const tax = Math.round(gross * 0.18)
    const ret = Math.round(gross * 0.05)
    const adv = i % 3 === 0 ? 50000 : 0
    const net = gross + tax - ret - adv
    return {
      id: `cb-${i + 1}`,
      referenceNumber: `CB-2026-${String(i + 1).padStart(4, '0')}`,
      contractorId: wo.contractorId,
      workOrderId: wo.id,
      projectId: wo.projectId,
      billingPeriod: 'Nov 2026',
      billDate: daysOffsetISO(-25 + i),
      previousBilledValue: Math.round(wo.billedValue * 0.55),
      currentGrossValue: gross,
      taxAmount: tax,
      retentionAmount: ret,
      advanceRecovery: adv,
      otherDeductions: 0,
      netPayable: net,
      paidAmount: i < 9 ? net : 0,
      status: i < 9 ? 'Paid' : i < 13 ? 'Approved' : 'Submitted',
      createdAt: ts,
      updatedAt: ts,
    }
  })

  // 15. Equipment, Usage, Fuel, Maintenance
  const equipment: Equipment[] = EQUIPMENT_CATEGORIES.map((cat, i) => ({
    id: `eqp-${i + 1}`,
    referenceNumber: `EQP-${String(i + 1).padStart(4, '0')}`,
    name: `${cat} #${i + 1}`,
    category: cat,
    brand: pick(['JCB', 'Schwing Stetter', 'L&T', 'Kirloskar', 'Bosch', 'Caterpillar']),
    model: `MOD-${200 + i}`,
    serialNumber: `SN-DEMO-${10000 + i * 77}`,
    ownershipType: i % 3 === 0 ? 'Rented' : 'Owned',
    rentalRate: i % 3 === 0 ? randInt(1200, 4500) : undefined,
    rentalUnit: i % 3 === 0 ? 'day' : undefined,
    projectId: projects[i % projects.length].id,
    operatorName: PERSON_NAMES[(i + 18) % PERSON_NAMES.length],
    meterReading: randInt(450, 3800),
    nextMaintenanceDate: daysOffsetISO(i % 5 === 0 ? -3 : randInt(5, 45)),
    fuelType: cat.includes('Electric') || cat.includes('Power') || cat === 'Scaffolding' ? 'Electric/Manual' : 'Diesel',
    status: i % 6 === 0 ? 'Under maintenance' : i % 4 === 0 ? 'Idle' : 'Operating',
    createdAt: ts,
    updatedAt: ts,
  }))

  const equipmentUsage: EquipmentUsageLog[] = Array.from({ length: 24 }, (_, i) => {
    const eq = equipment[i % equipment.length]
    const op = randInt(4, 9)
    return {
      id: `eu-${i + 1}`,
      equipmentId: eq.id,
      equipmentName: eq.name,
      projectId: eq.projectId ?? projects[0].id,
      date: daysOffsetISO(-20 + i),
      operatorName: eq.operatorName ?? 'Operator',
      openingMeter: eq.meterReading - (24 - i) * op,
      closingMeter: eq.meterReading - (24 - i) * op + op,
      operatingHours: op,
      idleHours: randInt(0, 2),
      rentalCost: eq.ownershipType === 'Rented' ? Math.round((eq.rentalRate ?? 2000) * (op / 8)) : 0,
      createdAt: ts,
      updatedAt: ts,
    }
  })

  const fuelLogs: FuelLog[] = Array.from({ length: 20 }, (_, i) => {
    const eq = equipment[i % 10]
    const qty = randInt(25, 110)
    const price = 94.5
    return {
      id: `fl-${i + 1}`,
      equipmentId: eq.id,
      equipmentName: eq.name,
      projectId: eq.projectId ?? projects[0].id,
      date: daysOffsetISO(-22 + i),
      fuelType: 'Diesel',
      quantityLitres: qty,
      unitPrice: price,
      totalCost: fromPaise(Math.round(toPaise(price) * qty)),
      meterReading: eq.meterReading - i * 5,
      createdAt: ts,
      updatedAt: ts,
    }
  })

  const maintenance: MaintenanceRecord[] = Array.from({ length: 12 }, (_, i) => {
    const eq = equipment[i % equipment.length]
    return {
      id: `mnt-${i + 1}`,
      referenceNumber: `MNT-2026-${String(i + 1).padStart(4, '0')}`,
      equipmentId: eq.id,
      equipmentName: eq.name,
      maintenanceType: i % 3 === 0 ? 'Preventive maintenance' : i % 3 === 1 ? 'Scheduled service' : 'Corrective maintenance',
      scheduledDate: daysOffsetISO(-10 + i * 4),
      serviceDate: i < 5 ? daysOffsetISO(-9 + i * 4) : undefined,
      serviceProvider: 'Coimbatore Fleet Care (demo)',
      description: 'Engine oil, filter change, hydraulic pressure check',
      totalCost: randInt(4500, 28000),
      nextMaintenanceDate: daysOffsetISO(60 + i * 5),
      status: i < 5 ? 'Completed' : i < 8 ? 'Due' : 'Scheduled',
      createdAt: ts,
      updatedAt: ts,
    }
  })

  // 16. Finance: Budgets, RA Bills, Invoices, Supplier Bills, Payments, Expenses, Advances, Retentions
  const budgets: BudgetLine[] = []
  let budIdx = 1
  projects.forEach((p) => {
    const dist = [
      ['Materials', 0.48],
      ['Labour', 0.2],
      ['Subcontractors', 0.16],
      ['Equipment', 0.08],
      ['Site overhead', 0.08],
    ] as const
    dist.forEach(([cat, share], ci) => {
      const orig = Math.round(p.originalBudget * share)
      const rev = Math.round(p.approvedBudgetRevisions * share)
      const revised = orig + rev
      const actual = Math.round(revised * (p.actualProgress / 100) * (p.scheduleStatus === 'Delayed' ? 1.07 : 0.96))
      budgets.push({
        id: `bud-${budIdx}`,
        referenceNumber: `BUD-${String(budIdx).padStart(4, '0')}`,
        projectId: p.id,
        costCode: `CC-${ci + 1}00`,
        category: cat,
        wbsCode: `${ci + 1}.0`,
        originalBudget: orig,
        approvedRevisions: rev,
        revisedBudget: revised,
        actualCost: actual,
        openCommitments: Math.round((revised - actual) * 0.22),
        status: 'Approved',
        createdAt: ts,
        updatedAt: ts,
      })
      budIdx++
    })
  })

  const raBills: RunningAccountBill[] = []
  const invoices: ClientInvoice[] = []
  const payments: PaymentRecord[] = []
  let raIdx = 1
  let invIdx = 1
  let payIdx = 1

  projects.slice(0, 10).forEach((p, pi) => {
    const count = p.actualProgress >= 60 ? 2 : 1
    let prevCum = 0
    for (let r = 0; r < count; r++) {
      const cum = Math.round(p.revisedContractValue * ((p.actualProgress * (r === 0 && count === 2 ? 0.55 : 0.92)) / 100))
      const cur = Math.max(250000, cum - prevCum)
      const ret = Math.round(cur * 0.05)
      const advRec = Math.round(cur * 0.08)
      const tax = Math.round(cur * 0.18)
      const net = cur + tax - ret - advRec
      const isPaid = r === 0 && pi < 7
      const isPartial = !isPaid && pi % 2 === 0
      const paid = isPaid ? net : isPartial ? Math.round(net * 0.55) : 0
      const raId = `ra-bill-${raIdx}`
      const invId = `inv-${invIdx}`
      const invRef = `INV-2026-${String(invIdx).padStart(4, '0')}`
      const billDate = daysOffsetISO(-65 + r * 35 + pi * 2)
      const dueDate = daysOffsetISO(-35 + r * 35 + pi * 2)

      raBills.push({
        id: raId,
        referenceNumber: `RA-2026-${String(raIdx).padStart(4, '0')}`,
        projectId: p.id,
        clientId: p.clientId,
        billingPeriod: r === 0 ? 'Oct 2026' : 'Nov 2026',
        billDate,
        previousCertifiedValue: prevCum,
        currentWorkValue: cur,
        cumulativeCertifiedValue: prevCum + cur,
        retentionPct: 5,
        retentionAmount: ret,
        advanceRecovery: advRec,
        taxPct: 18,
        taxAmount: tax,
        netPayable: net,
        paidAmount: paid,
        linkedInvoiceId: invId,
        status: isPaid ? 'Paid' : isPartial ? 'Partially paid' : 'Invoiced',
        createdAt: ts,
        updatedAt: ts,
      })

      invoices.push({
        id: invId,
        referenceNumber: invRef,
        clientId: p.clientId,
        projectId: p.id,
        raBillId: raId,
        invoiceType: 'Running Account invoice',
        invoiceDate: billDate,
        dueDate,
        taxableAmount: cur,
        taxPct: 18,
        taxAmount: tax,
        retentionAmount: ret,
        advanceAdjustment: advRec,
        totalAmount: net,
        paidAmount: paid,
        status: isPaid ? 'Paid' : isPartial ? 'Partially paid' : dueDate < daysOffsetISO(0) ? 'Overdue' : 'Issued',
        createdAt: ts,
        updatedAt: ts,
      })

      if (paid > 0) {
        payments.push({
          id: `pay-${payIdx}`,
          referenceNumber: `REC-2026-${String(payIdx).padStart(4, '0')}`,
          direction: 'INFLOW',
          partyType: 'Client',
          partyId: p.clientId,
          partyName: clients.find((c) => c.id === p.clientId)?.companyName ?? 'Client',
          projectId: p.id,
          linkedDocId: invId,
          linkedDocRef: invRef,
          paymentDate: daysOffsetISO(-50 + r * 30 + pi * 2),
          amount: paid,
          method: pick(['Bank transfer', 'Cheque', 'UPI']),
          transactionRef: `UTR-DEMO-${880000 + payIdx}`,
          status: 'Confirmed',
          createdAt: ts,
          updatedAt: ts,
        })
        payIdx++
      }

      prevCum += cur
      raIdx++
      invIdx++
    }
  })

  const supplierBills: SupplierBill[] = purchaseOrders.slice(0, 20).map((po, i) => {
    const paid = po.paymentStatus === 'Paid' ? po.totalAmount : po.paymentStatus === 'Partially paid' ? Math.round(po.totalAmount * 0.5) : 0
    if (paid > 0) {
      payments.push({
        id: `pay-${payIdx}`,
        referenceNumber: `PAY-2026-${String(payIdx).padStart(4, '0')}`,
        direction: 'OUTFLOW',
        partyType: 'Supplier',
        partyId: po.supplierId,
        partyName: suppliers.find((s) => s.id === po.supplierId)?.name ?? 'Supplier',
        projectId: po.projectId,
        linkedDocId: `sb-${i + 1}`,
        linkedDocRef: `SB-2026-${String(i + 1).padStart(4, '0')}`,
        paymentDate: daysOffsetISO(-30 + i),
        amount: paid,
        method: 'Bank transfer',
        transactionRef: `NEFT-DEMO-${770000 + payIdx}`,
        status: 'Confirmed',
        createdAt: ts,
        updatedAt: ts,
      })
      payIdx++
    }
    return {
      id: `sb-${i + 1}`,
      referenceNumber: `SB-2026-${String(i + 1).padStart(4, '0')}`,
      supplierInvoiceRef: `SINV-${5000 + i}`,
      supplierId: po.supplierId,
      poId: po.id,
      projectId: po.projectId,
      billDate: daysOffsetISO(-35 + i),
      dueDate: daysOffsetISO(-5 + i * 2),
      subtotal: po.subtotal,
      taxAmount: po.taxAmount,
      freightAmount: po.freightAmount,
      totalAmount: po.totalAmount,
      paidAmount: paid,
      matchStatus: i === 5 ? 'Exception pending' : 'Matched',
      status: paid >= po.totalAmount ? 'Paid' : paid > 0 ? 'Partially paid' : i === 5 ? 'Exception pending' : 'Approved',
      createdAt: ts,
      updatedAt: ts,
    }
  })

  const expenses: Expense[] = Array.from({ length: 30 }, (_, i) => {
    const p = projects[i % projects.length]
    const amt = randInt(3500, 48000)
    return {
      id: `exp-${i + 1}`,
      referenceNumber: `EXP-2026-${String(i + 1).padStart(4, '0')}`,
      projectId: p.id,
      category: EXPENSE_CATEGORIES[i % EXPENSE_CATEGORIES.length],
      description: `${EXPENSE_CATEGORIES[i % EXPENSE_CATEGORIES.length]} — ${p.city} site`,
      expenseDate: daysOffsetISO(-45 + i),
      amount: amt,
      taxAmount: 0,
      paymentMethod: pick(['UPI', 'Bank transfer', 'Cash']),
      recordedBy: p.siteEngineer,
      status: i < 20 ? 'Paid' : i < 26 ? 'Approved' : 'Submitted',
      createdAt: ts,
      updatedAt: ts,
    }
  })

  const advances: AdvanceRecord[] = Array.from({ length: 12 }, (_, i) => {
    const p = projects[i % projects.length]
    const orig = i < 4 ? Math.round(p.originalContractValue * 0.08) : randInt(2, 8) * 100000
    const rec = Math.round(orig * 0.45)
    return {
      id: `adv-${i + 1}`,
      referenceNumber: `ADV-2026-${String(i + 1).padStart(4, '0')}`,
      advanceType: i < 4 ? 'Client advance received' : i < 8 ? 'Contractor advance paid' : 'Supplier advance paid',
      partyName: i < 4 ? clients[i].companyName : i < 8 ? contractors[i].name : suppliers[i].name,
      projectId: p.id,
      advanceDate: daysOffsetISO(-90 + i * 5),
      originalAmount: orig,
      recoveredAmount: rec,
      refundedAmount: 0,
      recoveryTerms: 'Pro-rata recovery against RA bills',
      status: rec >= orig ? 'Settled' : 'Partially recovered',
      createdAt: ts,
      updatedAt: ts,
    }
  })

  const retentions: RetentionRecord[] = raBills.slice(0, 12).map((rb, i) => ({
    id: `ret-${i + 1}`,
    referenceNumber: `RET-2026-${String(i + 1).padStart(4, '0')}`,
    retentionType: i % 2 === 0 ? 'Client retention receivable' : 'Contractor retention payable',
    partyName: i % 2 === 0 ? (clients.find((c) => c.id === rb.clientId)?.companyName ?? 'Client') : contractors[i % contractors.length].name,
    projectId: rb.projectId,
    sourceRef: rb.referenceNumber,
    retentionPct: 5,
    amount: rb.retentionAmount,
    releasedAmount: 0,
    expectedReleaseDate: daysOffsetISO(180 + i * 10),
    status: 'Held',
    createdAt: ts,
    updatedAt: ts,
  }))

  // 17. Changes, Quality, Safety
  const variations: VariationOrder[] = Array.from({ length: 12 }, (_, i) => {
    const p = projects[i % projects.length]
    const impact = (i % 4 === 3 ? -1 : 1) * randInt(2, 14) * 100000
    return {
      id: `vo-${i + 1}`,
      referenceNumber: `VO-2026-${String(i + 1).padStart(4, '0')}`,
      projectId: p.id,
      clientId: p.clientId,
      variationType: pick(['Additional work', 'Specification change', 'Quantity increase', 'Client-requested change']),
      description: pick(['Upgraded lobby flooring to Italian marble', 'Added rooftop solar mounting pedestals', 'Extended boundary wall by 45m', 'Revised false ceiling acoustic spec']),
      reason: 'Client architectural revision',
      requestedDate: daysOffsetISO(-40 + i * 3),
      costImpact: Math.round(impact * 0.8),
      contractValueImpact: impact,
      scheduleImpactDays: randInt(0, 14),
      appliedToProject: i < 5,
      status: i < 5 ? 'Approved' : i < 9 ? 'Client approval pending' : 'Under review',
      createdAt: ts,
      updatedAt: ts,
    }
  })

  const extensions: ExtensionOfTime[] = Array.from({ length: 6 }, (_, i) => ({
    id: `eot-${i + 1}`,
    referenceNumber: `EOT-2026-${String(i + 1).padStart(4, '0')}`,
    projectId: projects[i % projects.length].id,
    delayEvent: pick(['Heavy monsoon rainfall', 'Drawing approval delay', 'Utility shifting clearance']),
    delayStart: daysOffsetISO(-60 + i * 8),
    delayEnd: daysOffsetISO(-48 + i * 8),
    requestedDays: randInt(10, 28),
    approvedDays: i < 3 ? randInt(7, 18) : 0,
    responsibleParty: i % 2 === 0 ? 'Neutral / Force Majeure' : 'Client',
    reason: 'Supported by site diary & weather records',
    status: i < 3 ? 'Approved' : 'Under review',
    createdAt: ts,
    updatedAt: ts,
  }))

  const claims: ClaimRecord[] = Array.from({ length: 6 }, (_, i) => ({
    id: `clm-${i + 1}`,
    referenceNumber: `CLM-2026-${String(i + 1).padStart(4, '0')}`,
    projectId: projects[i % projects.length].id,
    claimType: pick(['Material price escalation', 'Additional work', 'Delay-related claim']),
    description: 'Submitted with supporting invoice indices and site records.',
    claimAmount: randInt(2, 12) * 100000,
    approvedAmount: i < 2 ? randInt(1, 6) * 100000 : 0,
    submittedDate: daysOffsetISO(-35 + i * 5),
    status: i < 2 ? 'Partially approved' : 'Under review',
    createdAt: ts,
    updatedAt: ts,
  }))

  const qualityInspections: QualityInspection[] = Array.from({ length: 24 }, (_, i) => {
    const p = projects[i % projects.length]
    return {
      id: `qi-${i + 1}`,
      referenceNumber: `QI-2026-${String(i + 1).padStart(4, '0')}`,
      projectId: p.id,
      workActivity: pick(['Footing Reinforcement', 'Slab Shuttering', 'Concrete Pour', 'Masonry Alignment', 'Waterproofing Pond Test', 'Electrical Megger Test']),
      inspectionType: pick(['Reinforcement inspection', 'Concrete work inspection', 'Masonry inspection', 'Waterproofing inspection', 'Finishing inspection']),
      requestedDate: daysOffsetISO(-25 + i),
      inspectionDate: daysOffsetISO(-24 + i),
      inspector: 'Anitha Krishnan',
      result: i % 6 === 0 ? 'Fail' : i % 5 === 0 ? 'Pending' : 'Pass',
      status: i % 6 === 0 ? 'Failed' : i % 5 === 0 ? 'Scheduled' : 'Passed',
      createdAt: ts,
      updatedAt: ts,
    }
  })

  const materialTests: MaterialTest[] = Array.from({ length: 16 }, (_, i) => ({
    id: `mt-${i + 1}`,
    referenceNumber: `TST-2026-${String(i + 1).padStart(4, '0')}`,
    projectId: projects[i % projects.length].id,
    materialName: i % 2 === 0 ? 'Concrete M25 Cubes (28-day)' : 'TMT Steel Fe550D 16mm',
    batchRef: `BATCH-${202600 + i}`,
    testType: i % 2 === 0 ? 'Concrete cube test record' : 'Steel test certificate record',
    sampleDate: daysOffsetISO(-35 + i * 2),
    testDate: daysOffsetISO(-7 + i),
    laboratory: 'Kongu Civil Testing Lab (Demo)',
    acceptanceCriteria: i % 2 === 0 ? '>= 25 N/mm²' : 'Yield >= 550 MPa',
    recordedResult: i % 2 === 0 ? `${26.5 + (i % 5) * 0.9} N/mm²` : `${568 + i * 2} MPa`,
    result: i === 14 ? 'Fail' : 'Pass',
    status: 'Verified',
    createdAt: ts,
    updatedAt: ts,
  }))

  const ncrs: NonConformanceReport[] = Array.from({ length: 10 }, (_, i) => ({
    id: `ncr-${i + 1}`,
    referenceNumber: `NCR-2026-${String(i + 1).padStart(4, '0')}`,
    projectId: projects[i % projects.length].id,
    workActivity: pick(['Column Honeycombing', 'Tile Hollowness', 'Plaster Crack', 'Rebar Cover Shortage']),
    description: 'Non-conformance logged during routine QA walkthrough (fictional demo record).',
    severity: i % 3 === 0 ? 'High' : 'Medium',
    raisedDate: daysOffsetISO(-20 + i * 2),
    responsibleParty: contractors[i % contractors.length].name,
    correctiveAction: 'Chip, clean, apply approved repair mortar and re-inspect.',
    dueDate: daysOffsetISO(-2 + i * 2),
    status: i < 4 ? 'Open' : i < 7 ? 'Correction in progress' : 'Closed',
    createdAt: ts,
    updatedAt: ts,
  }))

  const snags: SnagItem[] = Array.from({ length: 14 }, (_, i) => ({
    id: `sng-${i + 1}`,
    referenceNumber: `SNG-2026-${String(i + 1).padStart(4, '0')}`,
    projectId: projects[i % projects.length].id,
    location: `Flat ${(i % 4) + 1}0${(i % 3) + 1}`,
    description: pick(['Window gasket gap', 'Paint touch-up near switchboard', 'Minor tile lippage in balcony', 'Bathroom slope water ponding']),
    category: pick(['Painting', 'Flooring', 'Aluminium', 'Plumbing']),
    responsibleContractor: contractors[i % contractors.length].name,
    priority: pick(['Low', 'Medium', 'High']),
    raisedDate: daysOffsetISO(-15 + i),
    dueDate: daysOffsetISO(5 + i),
    status: i < 5 ? 'Open' : i < 10 ? 'In progress' : 'Closed',
    createdAt: ts,
    updatedAt: ts,
  }))

  const safetyRecords: SafetyRecord[] = [
    ...Array.from({ length: 8 }, (_, i) => ({
      id: `saf-ins-${i + 1}`, referenceNumber: `SFI-2026-${String(i + 1).padStart(4, '0')}`,
      recordType: 'Inspection' as const, projectId: projects[i % projects.length].id, date: daysOffsetISO(-18 + i * 2),
      category: 'Scaffolding & Edge Protection', title: 'Weekly site safety walkthrough',
      severity: 'Medium' as const, reportedBy: 'Saravanan P', status: i < 5 ? ('Completed' as const) : ('Scheduled' as const), createdAt: ts, updatedAt: ts,
    })),
    ...Array.from({ length: 8 }, (_, i) => ({
      id: `saf-obs-${i + 1}`, referenceNumber: `SFO-2026-${String(i + 1).padStart(4, '0')}`,
      recordType: 'Observation' as const, projectId: projects[i % projects.length].id, date: daysOffsetISO(-14 + i * 2),
      category: pick(['PPE Compliance', 'Housekeeping', 'Work at Height', 'Electrical Cable Routing']),
      title: pick(['Missing guardrail section on 2nd floor', 'Loose cable across walkway', 'Worker without chin strap on helmet', 'Debris near staircase landing']),
      severity: i % 3 === 0 ? ('High' as const) : ('Low' as const), reportedBy: 'Saravanan P', assignedTo: projects[i % projects.length].siteEngineer,
      status: i < 3 ? ('Open' as const) : ('Closed' as const), createdAt: ts, updatedAt: ts,
    })),
    ...Array.from({ length: 4 }, (_, i) => ({
      id: `saf-inc-${i + 1}`, referenceNumber: `INC-2026-${String(i + 1).padStart(4, '0')}`,
      recordType: 'Incident' as const, projectId: projects[i % projects.length].id, date: daysOffsetISO(-30 + i * 7),
      category: i % 2 === 0 ? 'Near miss' : 'Unsafe condition', title: 'Fictional demo near-miss log for reporting workflow',
      severity: 'Low' as const, reportedBy: 'Saravanan P', status: i < 2 ? ('Closed' as const) : ('Under investigation' as const), createdAt: ts, updatedAt: ts,
    })),
    ...Array.from({ length: 6 }, (_, i) => ({
      id: `saf-tbm-${i + 1}`, referenceNumber: `TBM-2026-${String(i + 1).padStart(4, '0')}`,
      recordType: 'Toolbox' as const, projectId: projects[i % projects.length].id, date: daysOffsetISO(-12 + i * 2),
      category: 'Work at Height / Lifting', title: 'Morning toolbox safety briefing',
      quantity: randInt(18, 42), reportedBy: 'Saravanan P', status: 'Completed' as const, createdAt: ts, updatedAt: ts,
    })),
    ...Array.from({ length: 6 }, (_, i) => ({
      id: `saf-ppe-${i + 1}`, referenceNumber: `PPE-2026-${String(i + 1).padStart(4, '0')}`,
      recordType: 'PPE' as const, projectId: projects[i % projects.length].id, date: daysOffsetISO(-20 + i * 3),
      category: pick(['Safety helmet', 'Safety shoes', 'Reflective vest', 'Safety harness']), title: 'Issued PPE kit to site crew',
      quantity: randInt(5, 18), reportedBy: 'Selvakumar M', status: 'Completed' as const, createdAt: ts, updatedAt: ts,
    })),
  ]

  // 18. Documents, Drawings, Tasks, Handovers, Warranties, Notifications, Activity Logs
  const documents: DocumentRecord[] = Array.from({ length: 24 }, (_, i) => ({
    id: `doc-${i + 1}`,
    referenceNumber: `DOC-2026-${String(i + 1).padStart(4, '0')}`,
    title: `${projects[i % projects.length].name} — ${pick(['Contract Agreement', 'Structural Drawing Pack', 'Soil Test Report', 'Municipal Approval', 'QA Checklist', 'Handover Dossier'])}`,
    projectId: projects[i % projects.length].id,
    category: pick(['Construction contracts', 'Structural drawings', 'Approval documents', 'Site documents', 'Quality records', 'Handover documents']),
    revision: `R${(i % 3) + 1}`,
    uploadDate: daysOffsetISO(-40 + i),
    uploadedBy: 'Divya Bharathi',
    expiryDate: i % 5 === 0 ? daysOffsetISO(15 + i) : undefined,
    status: i % 7 === 0 ? 'Under review' : 'Approved',
    createdAt: ts,
    updatedAt: ts,
  }))

  const drawings: DrawingRevision[] = Array.from({ length: 18 }, (_, i) => {
    const disc = DRAWING_DISCIPLINES[i % DRAWING_DISCIPLINES.length]
    const p = projects[i % projects.length]
    return {
      id: `drw-${i + 1}`,
      referenceNumber: `DRW-2026-${String(i + 1).padStart(4, '0')}`,
      drawingNumber: `${disc.slice(0, 3).toUpperCase()}-${101 + i}`,
      title: `${disc} Layout — Floor ${(i % 5) + 1}`,
      projectId: p.id,
      discipline: disc,
      revision: i % 3 === 0 ? 'R2' : 'R1',
      revisionNotes: i % 3 === 0 ? 'Updated shaft opening dimensions' : 'Initial IFC issue',
      preparedBy: 'Deepak Raj',
      issueDate: daysOffsetISO(-30 + i * 2),
      isCurrent: true,
      status: i % 4 === 0 ? 'Issued for construction' : i % 3 === 0 ? 'Approved' : 'Issued for review',
      createdAt: ts,
      updatedAt: ts,
    }
  })

  const tasks: TaskItem[] = Array.from({ length: 24 }, (_, i) => ({
    id: `tsk-${i + 1}`,
    referenceNumber: `TSK-${String(i + 1).padStart(4, '0')}`,
    title: pick(['Review pending purchase requisitions', 'Verify steel BBS before slab pour', 'Approve contractor RA bill', 'Conduct client site walkthrough', 'Update weekly DPR summary', 'Follow up overdue invoice']),
    projectId: projects[i % projects.length].id,
    assignedTo: PERSON_NAMES[i % 10],
    startDate: daysOffsetISO(-5 + (i % 6)),
    dueDate: daysOffsetISO(-2 + i),
    priority: i % 4 === 0 ? 'Critical' : i % 2 === 0 ? 'High' : 'Medium',
    status: i < 8 ? 'Pending' : i < 16 ? 'In progress' : 'Completed',
    createdAt: ts,
    updatedAt: ts,
  }))

  const handovers: HandoverRecord[] = projects.filter((p) => p.actualProgress >= 65).map((p, i) => ({
    id: `ho-${i + 1}`,
    referenceNumber: `HO-2026-${String(i + 1).padStart(4, '0')}`,
    projectId: p.id,
    clientId: p.clientId,
    plannedHandoverDate: p.plannedCompletionDate,
    actualHandoverDate: p.status === 'Handed over' ? p.actualCompletionDate : undefined,
    responsibleManager: p.projectManager,
    checklistCompleted: p.status === 'Handed over' ? 13 : p.status === 'Completed' ? 11 : 7,
    checklistTotal: 13,
    openSnags: p.status === 'Handed over' ? 0 : randInt(1, 5),
    warrantyStartDate: p.status === 'Handed over' ? p.actualCompletionDate : undefined,
    dlpMonths: 12,
    status: p.status === 'Handed over' ? 'Handed over' : p.status === 'Completed' ? 'Ready for handover' : 'Preparing',
    createdAt: ts,
    updatedAt: ts,
  }))

  const warranties: WarrantyRecord[] = projects.slice(0, 6).map((p, i) => ({
    id: `war-${i + 1}`,
    referenceNumber: `WAR-2026-${String(i + 1).padStart(4, '0')}`,
    projectId: p.id,
    clientId: p.clientId,
    item: i % 2 === 0 ? 'Terrace Waterproofing System (5 yrs)' : 'Defect Liability Period (12 months)',
    responsibleParty: contractors[i % contractors.length].name,
    startDate: daysOffsetISO(-60 + i * 10),
    expiryDate: daysOffsetISO(i % 2 === 0 ? 1800 : 300),
    coverage: 'Workmanship & material performance as per contract agreement (demo).',
    recordType: i % 2 === 0 ? 'Warranty' : 'DLP',
    status: 'Active',
    createdAt: ts,
    updatedAt: ts,
  }))

  const notifications: NotificationItem[] = [
    { id: 'n-1', title: 'Low Stock Alert: Cement & TMT Steel', description: '3 site materials are below configured reorder levels.', category: 'Inventory', priority: 'High', read: false, route: '/inventory/low-stock', createdAt: ts, updatedAt: ts },
    { id: 'n-2', title: 'Delayed Projects Require Attention', description: 'Emerald Heights Apartments and Metro Point Office Building are behind baseline.', category: 'Schedule', priority: 'Critical', read: false, route: '/planning/gantt', createdAt: ts, updatedAt: ts },
    { id: 'n-3', title: 'Pending Purchase Requisitions', description: '6 purchase requisitions awaiting approval.', category: 'Procurement', priority: 'Medium', read: false, route: '/procurement/requisitions', createdAt: ts, updatedAt: ts },
    { id: 'n-4', title: 'Overdue Client Receivables', description: 'Running Account invoices past due date require follow-up.', category: 'Finance', priority: 'High', read: false, route: '/finance/receivables', createdAt: ts, updatedAt: ts },
    { id: 'n-5', title: 'Equipment Maintenance Due', description: 'Scheduled preventive service due for site machinery.', category: 'Equipment', priority: 'Medium', read: true, route: '/equipment/maintenance', createdAt: ts, updatedAt: ts },
    { id: 'n-6', title: 'Open Quality NCRs', description: '4 non-conformance reports await corrective closure.', category: 'Quality', priority: 'High', read: false, route: '/quality/ncr', createdAt: ts, updatedAt: ts },
  ]

  const activityLogs: ActivityLog[] = [
    { id: 'al-1', userName: 'Aravind Subramanian', role: 'Project Manager', action: 'PROJECT_UPDATED', entityType: 'Project', entityId: projects[0].id, entityRef: projects[0].referenceNumber, projectId: projects[0].id, description: `Updated execution progress for ${projects[0].name}`, timestamp: daysOffsetISO(0), createdAt: ts, updatedAt: ts },
    { id: 'al-2', userName: 'Selvakumar M', role: 'Storekeeper', action: 'GRN_POSTED', entityType: 'GoodsReceipt', entityId: goodsReceipts[0].id, entityRef: goodsReceipts[0].referenceNumber, projectId: goodsReceipts[0].projectId, description: `Posted accepted material receipt ${goodsReceipts[0].referenceNumber} to site store`, timestamp: daysOffsetISO(-1), createdAt: ts, updatedAt: ts },
    { id: 'al-3', userName: 'Priya Dharshini', role: 'Quantity Surveyor', action: 'RA_BILL_ISSUED', entityType: 'RunningAccountBill', entityId: raBills[0].id, entityRef: raBills[0].referenceNumber, projectId: raBills[0].projectId, description: `Certified and invoiced ${raBills[0].referenceNumber}`, timestamp: daysOffsetISO(-2), createdAt: ts, updatedAt: ts },
    { id: 'al-4', userName: 'Anitha Krishnan', role: 'Quality Engineer', action: 'INSPECTION_PASSED', entityType: 'QualityInspection', entityId: qualityInspections[1].id, entityRef: qualityInspections[1].referenceNumber, projectId: qualityInspections[1].projectId, description: `Completed ${qualityInspections[1].inspectionType} — Passed`, timestamp: daysOffsetISO(-3), createdAt: ts, updatedAt: ts },
  ]

  // Bulk write inside a transaction
  await db.transaction('rw', db.tables, async () => {
    await db.businessProfile.put(profile)
    await db.branches.bulkPut(branches)
    await db.clients.bulkPut(clients)
    await db.clientActivities.bulkPut(clientActivities)
    await db.projects.bulkPut(projects)
    await db.sites.bulkPut(sites)
    await db.suppliers.bulkPut(suppliers)
    await db.materials.bulkPut(materials)
    await db.enquiries.bulkPut(enquiries)
    await db.tenders.bulkPut(tenders)
    await db.rateAnalysis.bulkPut(rateAnalysis)
    await db.estimates.bulkPut(estimates)
    await db.quotations.bulkPut(quotations)
    await db.contracts.bulkPut(contracts)
    await db.boqItems.bulkPut(boqItems)
    await db.wbsNodes.bulkPut(wbsNodes)
    await db.scheduleActivities.bulkPut(scheduleActivities)
    await db.milestones.bulkPut(milestones)
    await db.dailyProgress.bulkPut(dailyProgress)
    await db.measurements.bulkPut(measurements)
    await db.siteDiaries.bulkPut(siteDiaries)
    await db.siteInstructions.bulkPut(siteInstructions)
    await db.siteIssues.bulkPut(siteIssues)
    await db.rfis.bulkPut(rfis)
    await db.sitePhotos.bulkPut(sitePhotos)
    await db.requisitions.bulkPut(requisitions)
    await db.rfqs.bulkPut(rfqs)
    await db.supplierQuotations.bulkPut(supplierQuotations)
    await db.purchaseOrders.bulkPut(purchaseOrders)
    await db.goodsReceipts.bulkPut(goodsReceipts)
    await db.stockTransactions.bulkPut(stockTransactions)
    await db.materialIssues.bulkPut(materialIssues)
    await db.stockTransfers.bulkPut(stockTransfers)
    await db.stockAdjustments.bulkPut(stockAdjustments)
    await db.employees.bulkPut(employees)
    await db.contractors.bulkPut(contractors)
    await db.labourGroups.bulkPut(labourGroups)
    await db.labourWorkers.bulkPut(labourWorkers)
    await db.attendance.bulkPut(attendance)
    await db.payroll.bulkPut(payroll)
    await db.workOrders.bulkPut(workOrders)
    await db.contractorBills.bulkPut(contractorBills)
    await db.equipment.bulkPut(equipment)
    await db.equipmentUsage.bulkPut(equipmentUsage)
    await db.fuelLogs.bulkPut(fuelLogs)
    await db.maintenance.bulkPut(maintenance)
    await db.budgets.bulkPut(budgets)
    await db.raBills.bulkPut(raBills)
    await db.invoices.bulkPut(invoices)
    await db.supplierBills.bulkPut(supplierBills)
    await db.payments.bulkPut(payments)
    await db.expenses.bulkPut(expenses)
    await db.advances.bulkPut(advances)
    await db.retentions.bulkPut(retentions)
    await db.variations.bulkPut(variations)
    await db.extensions.bulkPut(extensions)
    await db.claims.bulkPut(claims)
    await db.qualityInspections.bulkPut(qualityInspections)
    await db.materialTests.bulkPut(materialTests)
    await db.ncrs.bulkPut(ncrs)
    await db.snags.bulkPut(snags)
    await db.safetyRecords.bulkPut(safetyRecords)
    await db.documents.bulkPut(documents)
    await db.drawings.bulkPut(drawings)
    await db.tasks.bulkPut(tasks)
    await db.handovers.bulkPut(handovers)
    await db.warranties.bulkPut(warranties)
    await db.notifications.bulkPut(notifications)
    await db.activityLogs.bulkPut(activityLogs)
    await db.sequences.bulkPut([
      { prefix: 'PRJ-2026', year: 2026, current: projects.length },
      { prefix: 'SITE-2026', year: 2026, current: sites.length },
      { prefix: 'CLT-2026', year: 2026, current: clients.length },
      { prefix: 'PO-2026', year: 2026, current: purchaseOrders.length },
      { prefix: 'GRN-2026', year: 2026, current: goodsReceipts.length },
      { prefix: 'MI-2026', year: 2026, current: materialIssues.length },
      { prefix: 'STK-2026', year: 2026, current: stockTransactions.length },
      { prefix: 'DPR-2026', year: 2026, current: dailyProgress.length },
      { prefix: 'MB-2026', year: 2026, current: measurements.length },
      { prefix: 'INV-2026', year: 2026, current: invoices.length },
      { prefix: 'RA-2026', year: 2026, current: raBills.length },
      { prefix: 'REC-2026', year: 2026, current: payIdx },
      { prefix: 'PAY-2026', year: 2026, current: payIdx },
      { prefix: 'VO-2026', year: 2026, current: variations.length },
    ])
  })
}
