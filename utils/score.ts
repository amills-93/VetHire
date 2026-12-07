export interface ScoreBreakdownItem {
  id: string
  label: string
  score: number
  maxScore: number
  description: string
  details?: string[]
}

export interface ScoreResult {
  total: number
  breakdown: ScoreBreakdownItem[]
  grade: string
}

export interface ResumeDataForScoring {
  targetRole?: string
  sections?: Array<{
    id: string
    title: string
    bullets: Array<{
      id: string
      original: string
      current: string
    }>
  }>
  addedKeywords?: string[]
}

const COMMON_MILITARY_JARGON = [
  'afnet', 'majcom', 'majcoms', 'gsu', 'gsus', 'emass', 'ccri', 'ato', 'ao',
  'iava', 'iavas', 'iavb', 'iavbs', 'tcno', 'mto', 'cto', 'epb', 'epbs', 'aca', 'acas',
  'snco', 'sncoa', 'tsgt', 'tsgts', 'ssgt', 'ssgts', 'ncoic', 'flight chief', 'nosc',
  'c4isr', 'tdy', 'pmcs', 'ncoer', 'opord', 'conus', 'oconus', 's-3', 'coa', 'coas',
  'hand receipt', 'roes', 'disa tsr', 'tso lifecycle', 'dco-idm'
]

const ROLE_KEYWORDS: Record<string, string[]> = {
  'IT / Cybersecurity Management': [
    'network', 'security', 'compliance', 'director', 'manager', 'nist', 'rmf',
    'infrastructure', 'enterprise', 'operations', 'sla', 'incident response',
    'governance', 'leadership', 'team', 'servicenow', 'itil', 'budget', 'agile',
    'audit', 'risk', 'uptime', 'cyber'
  ],
  'Project Management': [
    'project', 'budget', 'timeline', 'stakeholder', 'agile', 'scrum', 'leadership',
    'deliverables', 'risk management', 'coordination', 'scope', 'milestone', 'governance'
  ],
  'Teaching & Training': [
    'curriculum', 'instruction', 'training', 'mentorship', 'facilitation', 'assessment',
    'student', 'learning', 'development', 'coaching', 'education'
  ],
  'Network Engineering': [
    'network', 'cisco', 'switch', 'router', 'firewall', 'sdn', 'bgp', 'ospf',
    'infrastructure', 'vpn', 'tcp/ip', 'dns', 'wan', 'lan', 'telecommunications'
  ]
}

const DEFAULT_ROLE_KEYWORDS = [
  'leadership', 'management', 'operations', 'strategy', 'coordination',
  'communication', 'compliance', 'budget', 'team', 'director', 'process'
]

export function calculateResumeScore(resume?: ResumeDataForScoring | null): ScoreResult {
  if (!resume || !resume.sections || resume.sections.length === 0) {
    return {
      total: 50,
      breakdown: [
        { id: 'sections', label: 'Sections Present', score: 10, maxScore: 20, description: 'Resume sections detected' },
        { id: 'metrics', label: 'Quantified Bullets', score: 15, maxScore: 25, description: 'Bullets with measurable impact' },
        { id: 'keywords', label: 'Target-Role Keywords', score: 15, maxScore: 30, description: 'Keyword alignment with role' },
        { id: 'jargon', label: 'Demilitarized Tone', score: 10, maxScore: 25, description: 'Civilian language conversion' }
      ],
      grade: 'Upload your resume to calculate your score'
    }
  }

  const sections = resume.sections || []
  let sectionsScore = 0
  const sectionTitles = sections.map(s => (s.title || '').toLowerCase())
  const hasProfile = sectionTitles.some(t => t.includes('profile') || t.includes('summary'))
  const hasCompetencies = sectionTitles.some(t => t.includes('comp') || t.includes('skill'))
  const hasExperience = sectionTitles.some(t => t.includes('exp') || t.includes('employment'))

  if (hasProfile) sectionsScore += 7
  if (hasCompetencies) sectionsScore += 7
  if (hasExperience) sectionsScore += 6
  sectionsScore = Math.min(20, sectionsScore)

  const allCurrentBullets = sections.flatMap(s => s.bullets?.map(b => b.current || '') || [])
  const metricRegex = /\b\d+(\.\d+)?%|\$\d+|\b\d{1,3}(,\d{3})+|\b\d+\+?\b|\b\d+x\b/i
  const bulletsWithMetrics = allCurrentBullets.filter(b => metricRegex.test(b))
  const metricsScore = Math.min(25, bulletsWithMetrics.length * 5)

  const targetRole = resume.targetRole || 'IT / Cybersecurity Management'
  const targetKeywords = ROLE_KEYWORDS[targetRole] || DEFAULT_ROLE_KEYWORDS
  const combinedText = allCurrentBullets.join(' ').toLowerCase()
  
  const matchedKeywords = new Set<string>()
  for (const kw of targetKeywords) {
    if (combinedText.includes(kw.toLowerCase())) {
      matchedKeywords.add(kw)
    }
  }

  if (resume.addedKeywords && Array.isArray(resume.addedKeywords)) {
    for (const ak of resume.addedKeywords) {
      if (combinedText.includes(ak.toLowerCase()) || ak.length > 0) {
        matchedKeywords.add(ak.toLowerCase())
      }
    }
  }
  const keywordsScore = Math.min(30, matchedKeywords.size * 3)

  const remainingJargonFound = new Set<string>()
  for (const jargon of COMMON_MILITARY_JARGON) {
    const regex = new RegExp(`\\b${jargon}\\b`, 'i')
    if (regex.test(combinedText)) {
      remainingJargonFound.add(jargon)
    }
  }

  const jargonPenalty = remainingJargonFound.size * 2.5
  const jargonScore = Math.max(0, Math.min(25, Math.round(25 - jargonPenalty)))

  const total = Math.min(100, Math.max(0, sectionsScore + metricsScore + keywordsScore + jargonScore))

  let grade = 'Needs improvement'
  if (total >= 75) {
    grade = 'Ready for civilian tech roles.'
  } else if (total >= 60) {
    grade = 'Good civilian foundation; review pending suggestions.'
  }

  const breakdown: ScoreBreakdownItem[] = [
    {
      id: 'sections',
      label: 'Sections Present',
      score: sectionsScore,
      maxScore: 20,
      description: `${[hasProfile && 'Profile', hasCompetencies && 'Competencies', hasExperience && 'Experience'].filter(Boolean).join(', ') || 'None'}`
    },
    {
      id: 'metrics',
      label: 'Quantified Bullets',
      score: metricsScore,
      maxScore: 25,
      description: `${bulletsWithMetrics.length} bullets with measurable impact/metrics`
    },
    {
      id: 'keywords',
      label: 'Target-Role Keywords',
      score: keywordsScore,
      maxScore: 30,
      description: `${matchedKeywords.size} role-aligned keywords matched`
    },
    {
      id: 'jargon',
      label: 'Demilitarized Tone',
      score: jargonScore,
      maxScore: 25,
      description: `${remainingJargonFound.size} untranslated military terms detected`
    }
  ]

  return { total, breakdown, grade }
}
