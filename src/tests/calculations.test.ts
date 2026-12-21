import { describe, expect, it } from 'vitest'
import {
  calcBOQMetrics,
  calcContractorBill,
  calcEstimateTotals,
  calcEVM,
  calcLabourWage,
  calcMeasurementQty,
  calcProjectProfitability,
  calcRABill,
  calcRateAnalysis,
  calculateCriticalPath,
  deriveStockSummaries,
  hasScheduleCycle,
  wouldCreateWbsCycle,
} from '@/services/business/calculations'
import type { ScheduleActivity, StockTransaction, WBSNode } from '@/types/erp'

describe('LEO Construction ERP Domain Calculations', () => {
  it('computes cost estimation distinguishing markup vs margin', () => {
    const res = calcEstimateTotals(
      [
        { id: '1', itemCode: 'A', category: 'RCC', description: 'Concrete', quantity: 10, unit: 'cum', materialRate: 5000, labourRate: 1000, equipmentRate: 500, subcontractRate: 0 },
      ],
      10,
      5,
      20,
      18
    )
    expect(res.directCost).toBe(65000)
    expect(res.overheadAmount).toBe(6500)
    expect(res.contingencyAmount).toBe(3250)
    expect(res.profitAmount).toBe(14950)
    expect(res.markupPct).toBeCloseTo(20, 1)
    expect(res.marginPct).toBeCloseTo(16.67, 1)
  })

  it('computes rate analysis with wastage and overhead', () => {
    const res = calcRateAnalysis(
      [
        { id: 'm1', resourceType: 'Material', name: 'Cement', unit: 'bags', quantity: 8, rate: 400, wastagePct: 5 },
        { id: 'l1', resourceType: 'Labour', name: 'Mason', unit: 'days', quantity: 1, rate: 800, wastagePct: 0 },
      ],
      1,
      10,
      10
    )
    expect(res.materialCost).toBe(3200)
    expect(res.wastageAmount).toBe(160)
    expect(res.labourCost).toBe(800)
    expect(res.unitRate).toBeCloseTo(5033.6, 1)
  })

  it('computes BOQ and measurement book quantities accurately', () => {
    const boq = calcBOQMetrics({ originalQty: 100, revisedQty: 120, unitRate: 500, executedQty: 60, certifiedQty: 50, billedQty: 30 })
    expect(boq.contractAmount).toBe(60000)
    expect(boq.remainingExecutable).toBe(60)
    expect(boq.remainingBillable).toBe(20)
    expect(boq.progressPct).toBe(50)

    expect(calcMeasurementQty('Volume', 2, 5, 4, 0.5, 1)).toBe(19)
    expect(calcMeasurementQty('Area', 3, 4, 2.5, 0, 0)).toBe(30)
  })

  it('detects WBS hierarchy cycles', () => {
    const nodes = [
      { id: 'a', parentId: null },
      { id: 'b', parentId: 'a' },
      { id: 'c', parentId: 'b' },
    ] as WBSNode[]
    expect(wouldCreateWbsCycle(nodes, 'a', 'c')).toBe(true)
    expect(wouldCreateWbsCycle(nodes, 'c', 'a')).toBe(false)
  })

  it('detects schedule cycles and computes deterministic critical path', () => {
    const acts = [
      { id: '1', durationDays: 5, dependencies: [] },
      { id: '2', durationDays: 10, dependencies: [{ predecessorId: '1', type: 'FS', lagDays: 0 }] },
      { id: '3', durationDays: 4, dependencies: [{ predecessorId: '1', type: 'FS', lagDays: 0 }] },
      { id: '4', durationDays: 3, dependencies: [{ predecessorId: '2', type: 'FS', lagDays: 0 }, { predecessorId: '3', type: 'FS', lagDays: 0 }] },
    ] as unknown as ScheduleActivity[]
    expect(hasScheduleCycle(acts)).toBe(false)
    const cp = calculateCriticalPath(acts)
    expect(cp.has('1')).toBe(true)
    expect(cp.has('2')).toBe(true)
    expect(cp.has('4')).toBe(true)
    expect(cp.has('3')).toBe(false)
  })

  it('computes weighted-average inventory without double-deducting consumption info', () => {
    const txns: StockTransaction[] = [
      { id: '1', referenceNumber: 'S1', materialId: 'm1', projectId: 'p1', siteId: 's1', txnType: 'OPENING', txnDate: '2026-01-01', quantity: 100, unitCost: 400, totalValue: 40000, createdAt: '1', updatedAt: '1' },
      { id: '2', referenceNumber: 'S2', materialId: 'm1', projectId: 'p1', siteId: 's1', txnType: 'GRN_IN', txnDate: '2026-01-02', quantity: 100, unitCost: 500, totalValue: 50000, createdAt: '2', updatedAt: '2' },
      { id: '3', referenceNumber: 'S3', materialId: 'm1', projectId: 'p1', siteId: 's1', txnType: 'ISSUE_OUT', txnDate: '2026-01-03', quantity: 50, unitCost: 450, totalValue: 22500, createdAt: '3', updatedAt: '3' },
      { id: '4', referenceNumber: 'S4', materialId: 'm1', projectId: 'p1', siteId: 's1', txnType: 'CONSUMPTION_INFO', txnDate: '2026-01-04', quantity: 40, unitCost: 450, totalValue: 18000, createdAt: '4', updatedAt: '4' },
    ]
    const [sum] = deriveStockSummaries(txns)
    expect(sum.avgUnitCost).toBe(450)
    expect(sum.closingQty).toBe(150)
    expect(sum.stockValue).toBe(67500)
  })

  it('computes EVM safely including zero denominator handling', () => {
    const evm = calcEVM(1000000, 50, 40, 500000)
    expect(evm.pv).toBe(500000)
    expect(evm.ev).toBe(400000)
    expect(evm.cpi).toBe(0.8)
    expect(evm.spi).toBe(0.8)
    expect(evm.eac).toBe(1250000)

    const zeroEvm = calcEVM(1000000, 0, 0, 0)
    expect(zeroEvm.cpi).toBeNull()
    expect(zeroEvm.spi).toBeNull()
    expect(zeroEvm.eac).toBeNull()
  })

  it('computes RA bills, contractor bills, wages, and profitability', () => {
    const ra = calcRABill({ previousCertifiedValue: 100000, cumulativeCertifiedValue: 300000, retentionPct: 5, advanceRecovery: 10000, taxPct: 18 })
    expect(ra.currentWorkValue).toBe(200000)
    expect(ra.retentionAmount).toBe(10000)
    expect(ra.taxAmount).toBe(36000)
    expect(ra.netPayable).toBe(216000)

    const cb = calcContractorBill({ currentGrossValue: 100000, taxPct: 18, retentionPct: 5, advanceRecovery: 5000, otherDeductions: 1000 })
    expect(cb.netPayable).toBe(107000)

    const wage = calcLabourWage({ payableDays: 6, dailyWage: 800, overtimeHours: 4, overtimeRate: 100, advanceRecovery: 500 })
    expect(wage.grossWages).toBe(5200)
    expect(wage.netPayable).toBe(4700)

    const prof = calcProjectProfitability({ originalContractValue: 1000000, approvedVariations: 200000, recognizedCost: 500000, forecastFinalCost: 900000 })
    expect(prof.revisedContractValue).toBe(1200000)
    expect(prof.forecastProfit).toBe(300000)
    expect(prof.forecastMarginPct).toBe(25)
  })
})
