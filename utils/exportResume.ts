import { jsPDF } from 'jspdf'
import type { ResumeSection } from '~/composables/useResume'

export interface ExportPdfOptions {
  fileName?: string
  candidateName: string
  contactLine?: string
  clearanceLine?: string
  sections: ResumeSection[]
  scoreTotal?: number
}

export function exportResumeToPdf(options: ExportPdfOptions): void {
  const doc = new jsPDF({
    unit: 'pt',
    format: 'letter'
  })

  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 50
  const contentWidth = pageWidth - margin * 2

  let y = 50

  const checkPageBreak = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - margin) {
      doc.addPage()
      y = margin
    }
  }

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.setTextColor(20, 20, 20)
  const nameText = options.candidateName.toUpperCase()
  doc.text(nameText, pageWidth / 2, y, { align: 'center' })
  y += 18

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9.5)
  doc.setTextColor(80, 80, 80)

  if (options.contactLine) {
    doc.text(options.contactLine, pageWidth / 2, y, { align: 'center' })
    y += 14
  }

  if (options.clearanceLine) {
    doc.text(options.clearanceLine, pageWidth / 2, y, { align: 'center' })
    y += 14
  }

  y += 6
  doc.setDrawColor(200, 200, 200)
  doc.setLineWidth(1)
  doc.line(margin, y, pageWidth - margin, y)
  y += 18

  for (const section of options.sections) {
    if (!section.bullets || section.bullets.length === 0) continue

    checkPageBreak(40)

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.setTextColor(30, 30, 30)
    doc.text(section.title.toUpperCase(), margin, y)
    y += 4

    doc.setDrawColor(220, 220, 220)
    doc.setLineWidth(0.5)
    doc.line(margin, y, pageWidth - margin, y)
    y += 14

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9.5)
    doc.setTextColor(40, 40, 40)

    for (const bullet of section.bullets) {
      const textToPrint = bullet.current || bullet.original
      const bulletIndent = 12
      const textWidth = contentWidth - bulletIndent

      const lines = doc.splitTextToSize(textToPrint, textWidth)
      const bulletHeight = lines.length * 13 + 4

      checkPageBreak(bulletHeight)

      doc.setFont('helvetica', 'bold')
      doc.text('•', margin + 2, y)

      doc.setFont('helvetica', 'normal')
      doc.text(lines, margin + bulletIndent, y)

      y += bulletHeight
    }

    y += 10
  }

  const exportFileName = options.fileName?.endsWith('.pdf')
    ? options.fileName
    : `${options.fileName || 'Civilian_Resume'}.pdf`

  doc.save(exportFileName)
}
