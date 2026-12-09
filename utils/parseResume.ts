import type { ResumeSection } from '~/composables/useResume'

export interface ParsedResumeResult {
  candidateName: string
  contactLine: string
  clearanceLine: string
  rawText: string
  sections: ResumeSection[]
}

const SECTION_HEADER_PATTERNS = [
  /^(PROFESSIONAL\s+)?SUMMARY$/i,
  /^(PROFESSIONAL\s+)?PROFILE$/i,
  /^(PROFESSIONAL\s+)?EXPERIENCE$/i,
  /^WORK(\s+EXPERIENCE|\s+HISTORY)?$/i,
  /^EMPLOYMENT(\s+HISTORY)?$/i,
  /^CORE\s+COMPETENCIES$/i,
  /^SKILLS(\s+&\s+ABILITIES)?$/i,
  /^TECHNICAL\s+SKILLS$/i,
  /^EDUCATION(\s+&\s+TRAINING)?$/i,
  /^AWARDS(\s+&\s+DECORATIONS)?$/i,
  /^CERTIFICATIONS?$/i
]

function isSectionHeader(line: string): boolean {
  const trimmed = line.trim()
  if (trimmed.length === 0 || trimmed.length > 50) return false
  return SECTION_HEADER_PATTERNS.some(p => p.test(trimmed)) || (
    trimmed === trimmed.toUpperCase() &&
    /^[A-Z]/.test(trimmed) &&
    trimmed.length > 3 &&
    !trimmed.includes('|') &&
    !trimmed.includes('@') &&
    !trimmed.includes(':') &&
    !trimmed.includes('/') &&
    !/\d/.test(trimmed) &&
    !/[.,)]$/.test(trimmed) &&
    !trimmed.startsWith('*') &&
    !trimmed.startsWith('-') &&
    !trimmed.startsWith('•')
  )
}

function cleanBulletText(text: string): string {
  return text
    .replace(/^[\s*•\-–—\d+.)]+/, '')
    .trim()
}

export function parseRawResumeText(rawText: string): ParsedResumeResult {
  // Drop "1 / 2" page markers
  const lines = rawText.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0 && !/^\d+ \/ \d+$/.test(l))

  let candidateName = 'Veteran Candidate'
  let contactLine = ''
  let clearanceLine = ''

  let lineIdx = 0

  if (lines.length > 0 && !SECTION_HEADER_PATTERNS.some(p => p.test(lines[0]))) {
    candidateName = lines[0]
    lineIdx++
  }

  while (lineIdx < lines.length && lineIdx < 4 && !isSectionHeader(lines[lineIdx])) {
    const l = lines[lineIdx]
    if (l.toLowerCase().includes('clearance') || l.toLowerCase().includes('ts/sci') || l.toLowerCase().includes('secret')) {
      clearanceLine = l
    } else if (l.includes('@') || l.includes('|') || /\d{3}/.test(l)) {
      contactLine = l
    }
    lineIdx++
  }

  const sections: ResumeSection[] = []
  let currentSection: ResumeSection = {
    id: 'general',
    title: 'General Experience',
    bullets: []
  }

  let bulletCounter = 1

  while (lineIdx < lines.length) {
    const line = lines[lineIdx]

    if (isSectionHeader(line)) {
      if (currentSection.bullets.length > 0) {
        sections.push(currentSection)
      }
      const sectionId = line.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `sec-${sections.length + 1}`
      currentSection = {
        id: sectionId,
        title: line,
        bullets: []
      }
      lineIdx++
      continue
    }

    const isBulletLine = /^[\s*•\-–—]/.test(line) || /^\d+[.)]\s+/.test(line)

    // A wrapped line (starts lowercase or with a bracket) continues the previous item
    const lastBullet = currentSection.bullets[currentSection.bullets.length - 1]
    if (!isBulletLine && lastBullet && /^[a-z(]/.test(line)) {
      lastBullet.original += ' ' + line
      lastBullet.current = lastBullet.original
      lineIdx++
      continue
    }

    if (isBulletLine) {
      let fullBullet = cleanBulletText(line)
      while (
        lineIdx + 1 < lines.length &&
        !isSectionHeader(lines[lineIdx + 1]) &&
        !/^[\s*•\-–—]/.test(lines[lineIdx + 1]) &&
        !/^\d+[.)]\s+/.test(lines[lineIdx + 1])
      ) {
        lineIdx++
        fullBullet += ' ' + lines[lineIdx].trim()
      }

      if (fullBullet.length > 0) {
        currentSection.bullets.push({
          id: `b-${bulletCounter++}`,
          original: fullBullet,
          current: fullBullet
        })
      }
    } else {
      if (line.includes('|') && (line.includes('Present') || /\d{4}/.test(line) || line.includes('Army') || line.includes('Air Force') || line.includes('Navy') || line.includes('Marines'))) {
        currentSection.bullets.push({
          id: `b-${bulletCounter++}`,
          original: line,
          current: line
        })
      } else {
        currentSection.bullets.push({
          id: `b-${bulletCounter++}`,
          original: line,
          current: line
        })
      }
    }

    lineIdx++
  }

  if (currentSection.bullets.length > 0) {
    sections.push(currentSection)
  }

  if (sections.length === 0) {
    sections.push({
      id: 'summary',
      title: 'Professional Summary',
      bullets: [
        {
          id: 'b-1',
          original: rawText.slice(0, 300).trim(),
          current: rawText.slice(0, 300).trim()
        }
      ]
    })
  }

  return {
    candidateName,
    contactLine,
    clearanceLine,
    rawText,
    sections
  }
}

export async function parseResumeFile(file: File): Promise<ParsedResumeResult> {
  const extension = file.name.split('.').pop()?.toLowerCase() || ''
  let extractedText = ''

  if (extension === 'txt') {
    extractedText = await file.text()
  } else if (extension === 'docx') {
    const mammoth = await import('mammoth')
    const arrayBuffer = await file.arrayBuffer()
    const result = await mammoth.extractRawText({ arrayBuffer })
    extractedText = result.value || ''
  } else if (extension === 'pdf') {
    const pdfjsLib = await import('pdfjs-dist')
    if (pdfjsLib.GlobalWorkerOptions && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
      // Bundled with the app so PDF import works offline / without a CDN
      const { default: workerUrl } = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
      pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl
    }
    const arrayBuffer = await file.arrayBuffer()
    const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) })
    const pdfDoc = await loadingTask.promise
    const pageTexts: string[] = []

    for (let i = 1; i <= pdfDoc.numPages; i++) {
      const page = await pdfDoc.getPage(i)
      const textContent = await page.getTextContent()
      // Rebuild lines: pdf.js returns text fragments, so start a new line when
      // a fragment ends a line or the vertical position changes.
      let pageString = ''
      let lastY: number | null = null
      for (const item of textContent.items as any[]) {
        const y = item.transform?.[5]
        if (lastY !== null && y !== undefined && Math.abs(y - lastY) > 2 && !pageString.endsWith('\n')) {
          pageString += '\n'
        }
        pageString += item.str || ''
        if (item.hasEOL) pageString += '\n'
        if (y !== undefined) lastY = y
      }
      // Items are separated by blank lines, so a single line break is a wrap: rejoin it
      if (pageString.includes('\n\n')) pageString = pageString.replace(/([^\n])\n(?![\n•*\-–])/g, '$1 ')
      pageTexts.push(pageString)
    }

    extractedText = pageTexts.join('\n\n')
  } else {
    throw new Error('Unsupported file format. Please upload a .txt, .docx, or .pdf file.')
  }

  if (!extractedText || extractedText.trim().length === 0) {
    throw new Error('The uploaded file appears to be empty or unreadable.')
  }

  return parseRawResumeText(extractedText)
}
