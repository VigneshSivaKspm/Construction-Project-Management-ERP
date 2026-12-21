import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import ExcelJS from 'exceljs'
import Papa from 'papaparse'
import { BRANDING } from '@/config/branding'
import { escapeCsvCell, formatDate } from '@/utils/format'

export interface ExportColumn<T = any> {
  header: string
  accessor: keyof T | ((row: T) => unknown)
  width?: number
}

function getValue<T>(row: T, accessor: keyof T | ((row: T) => unknown)): unknown {
  if (typeof accessor === 'function') return accessor(row)
  return (row as any)[accessor]
}

export function exportToCSV<T>(filename: string, rows: T[], columns: ExportColumn<T>[]) {
  const headerLine = columns.map((c) => escapeCsvCell(c.header)).join(',')
  const bodyLines = rows.map((row) =>
    columns.map((c) => escapeCsvCell(getValue(row, c.accessor))).join(',')
  )
  const csv = [headerLine, ...bodyLines].join('\r\n')
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  downloadBlob(blob, filename.endsWith('.csv') ? filename : `${filename}.csv`)
}

export async function exportToExcel<T>(
  filename: string,
  sheetName: string,
  rows: T[],
  columns: ExportColumn<T>[]
) {
  const wb = new ExcelJS.Workbook()
  wb.creator = BRANDING.companyName
  wb.created = new Date()

  const ws = wb.addWorksheet(sheetName.slice(0, 31) || 'Report')
  ws.columns = columns.map((c) => ({
    header: c.header,
    key: c.header,
    width: c.width ?? Math.max(14, c.header.length + 4),
  }))

  // Header styling
  const headerRow = ws.getRow(1)
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } }
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF172B42' },
  }
  headerRow.alignment = { vertical: 'middle', horizontal: 'left' }
  headerRow.height = 24

  for (const row of rows) {
    const obj: Record<string, unknown> = {}
    for (const col of columns) {
      obj[col.header] = getValue(row, col.accessor) ?? ''
    }
    ws.addRow(obj)
  }

  ws.views = [{ state: 'frozen', ySplit: 1 }]
  const buffer = await wb.xlsx.writeBuffer()
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  downloadBlob(blob, filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`)
}

export function exportToPDF<T>(params: {
  filename: string
  title: string
  subtitle?: string
  rows: T[]
  columns: ExportColumn<T>[]
  orientation?: 'portrait' | 'landscape'
  metaLines?: string[]
}) {
  const orientation = params.orientation ?? (params.columns.length > 6 ? 'landscape' : 'portrait')
  const doc = new jsPDF({ orientation, unit: 'pt', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()

  // Navy header band
  doc.setFillColor(23, 43, 66)
  doc.rect(0, 0, pageWidth, 64, 'F')
  // Amber accent bar
  doc.setFillColor(245, 158, 11)
  doc.rect(0, 64, pageWidth, 4, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(15)
  doc.text(BRANDING.shortName, 36, 30)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(203, 213, 225)
  doc.text(BRANDING.productTagline, 36, 46)

  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.text(params.title, pageWidth - 36, 30, { align: 'right' })

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  doc.setTextColor(226, 232, 240)
  doc.text(`Generated: ${formatDate(new Date(), 'dd MMM yyyy HH:mm')}`, pageWidth - 36, 46, {
    align: 'right',
  })

  let startY = 86
  if (params.subtitle) {
    doc.setTextColor(23, 33, 47)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.text(params.subtitle, 36, startY)
    startY += 16
  }

  if (params.metaLines && params.metaLines.length > 0) {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.5)
    doc.setTextColor(100, 116, 139)
    for (const line of params.metaLines) {
      doc.text(line, 36, startY)
      startY += 12
    }
    startY += 4
  }

  const head = [params.columns.map((c) => c.header)]
  const body = params.rows.map((row) =>
    params.columns.map((c) => {
      const val = getValue(row, c.accessor)
      if (val === null || val === undefined) return ''
      return String(val).replace(/₹/g, 'INR ')
    })
  )

  autoTable(doc, {
    startY,
    head,
    body,
    margin: { left: 36, right: 36, bottom: 40 },
    styles: {
      fontSize: 8,
      cellPadding: 5,
      textColor: [23, 33, 47],
      lineColor: [220, 227, 234],
      lineWidth: 0.4,
    },
    headStyles: {
      fillColor: [23, 43, 66],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    didDrawPage: (data) => {
      const pageHeight = doc.internal.pageSize.getHeight()
      doc.setFontSize(8)
      doc.setTextColor(100, 116, 139)
      doc.text(
        `${BRANDING.poweredBy}  |  Demonstration document — requires professional verification where applicable`,
        36,
        pageHeight - 20
      )
      doc.text(`Page ${data.pageNumber}`, pageWidth - 36, pageHeight - 20, { align: 'right' })
    },
  })

  doc.save(params.filename.endsWith('.pdf') ? params.filename : `${params.filename}.pdf`)
}

export function parseCsvFile(file: File): Promise<Record<string, string>[]> {
  return new Promise((resolve, reject) => {
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => resolve(results.data),
      error: (err) => reject(err),
    })
  })
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
