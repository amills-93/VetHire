import { calculateResumeScore, type ScoreResult } from '~/utils/score'

export type SuggestionStatus = 'pending' | 'accepted' | 'edited' | 'skipped'

export interface ResumeBullet {
  id: string
  original: string
  current: string
}

export interface ResumeSection {
  id: string
  title: string
  bullets: ResumeBullet[]
}

export interface ResumeSuggestion {
  id: string
  bulletId: string
  category: string
  original: string
  suggested: string
  why: string
  impact: number
  status: SuggestionStatus
}

export interface SavedJob {
  id: string
  title: string
  company: string
  location?: string
  salary?: string
  match?: number
  url?: string
  dateAdded?: string
}

export interface ResumeSnapshot {
  fileName: string
  targetRole: string
  hasUploaded: boolean
  candidateName?: string
  contactInfo?: string
  clearance?: string
  rawText?: string
  sections: ResumeSection[]
  suggestions: ResumeSuggestion[]
  addedKeywords: string[]
  savedJobs: SavedJob[]
}

const STORAGE_KEY = 'vethire_resume_store_v1'
const ADDED_KEYWORDS_BULLET_ID = 'added-keywords'

function getDefaultSections(): ResumeSection[] {
  return [
    {
      id: 'profile',
      title: 'Professional Profile',
      bullets: [
        {
          id: 'b-profile',
          original: 'IT and cybersecurity operations leader with 18 years of experience running secure enterprise networks...',
          current: 'Senior Infrastructure & Security Director with 18+ years leading enterprise network operations and federal compliance.'
        }
      ]
    },
    {
      id: 'competencies',
      title: 'Core Competencies',
      bullets: [
        {
          id: 'b-competencies',
          original: 'RMF / eMASS / ATO Pkgs • ACAS / HBSS-ESS / JRSS • DISA TSR / TSO Lifecycle • DCO-IDM / Hunt / CLEAR • CCRI / CSSP / KT-C • NIPR / SIPR / JWICS • TBMCS / GCCS-AF / AMHS • DoD 8140 IAT III / IAM II • COMSEC / KG-175 / TACLANE',
          current: 'RMF / eMASS / ATO Pkgs • ACAS / HBSS-ESS / JRSS • DISA TSR / TSO Lifecycle • DCO-IDM / Hunt / CLEAR • CCRI / CSSP / KT-C • NIPR / SIPR / JWICS • TBMCS / GCCS-AF / AMHS • DoD 8140 IAT III / IAM II • COMSEC / KG-175 / TACLANE'
        }
      ]
    },
    {
      id: 'experience',
      title: 'Experience',
      bullets: [
        {
          id: 'b-exp-title',
          original: 'Network Operations Manager (Flight Chief), U.S. Air Force Cyber Operations',
          current: 'Director of Network Operations & Infrastructure | USAF Cyber Operations'
        },
        {
          id: 'b-exp-1',
          original: 'Led 47-member flight sustaining AFNET backbone (NIPR/SIPR/JWICS) for 186 GSUs across 9 MAJCOMs; 99.997% uptime.',
          current: 'Led 47-member flight sustaining AFNET backbone (NIPR/SIPR/JWICS) for 186 GSUs across 9 MAJCOMs; 99.997% uptime.'
        },
        {
          id: 'b-exp-2',
          original: 'Oversaw TCNO/MTO/CTO compliance; closed 2,300+ IAVAs/IAVBs within suspense.',
          current: 'Oversaw TCNO/MTO/CTO compliance; closed 2,300+ IAVAs/IAVBs within suspense.'
        },
        {
          id: 'b-exp-3',
          original: 'Authored RMF packages for 14 enclaves via eMASS; achieved full ATO from AO with zero CAT I findings at CCRI.',
          current: 'Authored RMF packages for 14 enclaves via eMASS; achieved full ATO from AO with zero CAT I findings at CCRI.'
        },
        {
          id: 'b-exp-4',
          original: 'Drove ACC/AFCYBER NOSC transition to SDN-based architecture; recognized by 16 AF/CC.',
          current: 'Drove ACC/AFCYBER NOSC transition to SDN-based architecture; recognized by 16 AF/CC.'
        },
        {
          id: 'b-exp-5',
          original: 'Rated 7 TSgts/SSgts on EPBs/ACAs; 3x SNCO selected for SNCOA in-residence.',
          current: 'Rated 7 TSgts/SSgts on EPBs/ACAs; 3x SNCO selected for SNCOA in-residence.'
        }
      ]
    }
  ]
}

function getDefaultSuggestions(): ResumeSuggestion[] {
  return [
    {
      id: 'sug-1',
      bulletId: 'b-profile',
      category: 'Clarify target title',
      original: 'IT and cybersecurity operations leader with 18 years of experience running secure enterprise networks...',
      suggested: 'Senior Infrastructure & Security Director with 18+ years leading enterprise network operations and federal compliance.',
      why: 'Civilian recruiters search for industry titles rather than broad military descriptions.',
      impact: 6,
      status: 'accepted'
    },
    {
      id: 'sug-2',
      bulletId: 'b-exp-title',
      category: 'Translate rank to civilian leadership',
      original: 'Network Operations Manager (Flight Chief), U.S. Air Force Cyber Operations',
      suggested: 'Director of Network Operations & Infrastructure | USAF Cyber Operations',
      why: 'Flight Chief is a military tier; framing as Director matches civilian executive parity.',
      impact: 5,
      status: 'accepted'
    },
    {
      id: 'sug-3',
      bulletId: 'b-exp-1',
      category: 'Add measurable results',
      original: 'Led 47-member flight sustaining AFNET backbone (NIPR/SIPR/JWICS) for 186 GSUs across 9 MAJCOMs; 99.997% uptime.',
      suggested: 'Managed a 47-person team running a secure enterprise network for 186 sites across 9 regional commands, keeping 99.997% uptime.',
      why: 'Your numbers are strong. The acronyms around them hide them. Team size, site count, and uptime are what a hiring manager scans for.',
      impact: 7,
      status: 'pending'
    },
    {
      id: 'sug-4',
      bulletId: 'b-exp-3',
      category: 'Clarify compliance frameworks',
      original: 'Authored RMF packages for 14 enclaves via eMASS; achieved full ATO from AO with zero CAT I findings at CCRI.',
      suggested: 'Wrote NIST RMF security authorization packages for 14 networks and passed federal cybersecurity inspections with zero critical findings.',
      why: 'Civilian teams understand NIST RMF and audit compliance; military acronyms like eMASS and CCRI are obscure in private sector.',
      impact: 6,
      status: 'pending'
    },
    {
      id: 'sug-5',
      bulletId: 'b-exp-5',
      category: 'Civilianize staff appraisals',
      original: 'Rated 7 TSgts/SSgts on EPBs/ACAs; 3x SNCO selected for SNCOA in-residence.',
      suggested: 'Wrote annual performance reviews for 7 supervisors and mentored 3 team members into senior leadership programs.',
      why: 'EPBs and SNCOA are jargon. People leadership and career coaching resonate with every hiring director.',
      impact: 4,
      status: 'pending'
    }
  ]
}

function getDefaultSavedJobs(): SavedJob[] {
  return [
    {
      id: 'job-1',
      title: 'IT Operations Manager',
      company: 'Northline Health',
      location: 'Dallas, TX (Hybrid)',
      salary: '$105k – $130k',
      match: 69,
      url: 'https://www.linkedin.com/jobs/view/4012876543'
    }
  ]
}

function createInitialState(): ResumeSnapshot {
  return {
    fileName: 'Resume_Doe_USAF_3D1X2.pdf',
    targetRole: 'IT / Cybersecurity Management',
    hasUploaded: false,
    candidateName: 'MSGT (E-7) JANE J. DOE, USAF',
    contactInfo: 'San Antonio, TX | (210) 555-0133 | jane.doe@email.com',
    clearance: 'TS/SCI w/ CI Poly | 18 YOS | Retirement eff. 1 Mar 27',
    rawText: '',
    sections: getDefaultSections(),
    suggestions: getDefaultSuggestions(),
    addedKeywords: [],
    savedJobs: getDefaultSavedJobs()
  }
}

export function useResume() {
  const state = useState<ResumeSnapshot>('resume_state', () => createInitialState())
  const history = useState<ResumeSnapshot[]>('resume_history', () => [])
  const isInitialized = useState<boolean>('resume_store_initialized', () => false)

  const saveToStorage = () => {
    if (import.meta.client) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state.value))
        localStorage.setItem('resume_uploaded', state.value.hasUploaded ? 'true' : 'false')
      } catch (err) {
        console.warn('Failed to save resume state to localStorage', err)
      }
    }
  }

  const loadFromStorage = () => {
    if (import.meta.client) {
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw) {
          const parsed = JSON.parse(raw)
          if (parsed && typeof parsed === 'object') {
            state.value = {
              fileName: parsed.fileName || state.value.fileName,
              targetRole: parsed.targetRole || state.value.targetRole,
              hasUploaded: parsed.hasUploaded ?? (localStorage.getItem('resume_uploaded') === 'true'),
              candidateName: parsed.candidateName || state.value.candidateName,
              contactInfo: parsed.contactInfo || state.value.contactInfo,
              clearance: parsed.clearance || state.value.clearance,
              rawText: parsed.rawText || '',
              sections: Array.isArray(parsed.sections) ? parsed.sections : getDefaultSections(),
              suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : getDefaultSuggestions(),
              addedKeywords: Array.isArray(parsed.addedKeywords) ? parsed.addedKeywords : [],
              savedJobs: Array.isArray(parsed.savedJobs) ? parsed.savedJobs : getDefaultSavedJobs()
            }
          }
        } else {
          if (localStorage.getItem('resume_uploaded') === 'true') {
            state.value.hasUploaded = true
          }
        }
      } catch (err) {
        console.warn('Failed to load resume state from localStorage', err)
      }
    }
  }

  if (import.meta.client && !isInitialized.value) {
    loadFromStorage()
    isInitialized.value = true
  }

  const recordHistory = () => {
    const clone: ResumeSnapshot = JSON.parse(JSON.stringify(state.value))
    history.value.push(clone)
    if (history.value.length > 20) {
      history.value.shift()
    }
  }

  const undo = () => {
    if (history.value.length > 0) {
      const previous = history.value.pop()
      if (previous) {
        state.value = previous
        saveToStorage()
      }
    }
  }

  const canUndo = computed(() => history.value.length > 0)

  const updateBulletWithSuggestion = (bulletId: string, newText: string) => {
    for (const section of state.value.sections) {
      const bullet = section.bullets.find(b => b.id === bulletId)
      if (bullet) {
        bullet.current = newText
        return
      }
    }
  }

  const revertBulletToOriginal = (bulletId: string) => {
    for (const section of state.value.sections) {
      const bullet = section.bullets.find(b => b.id === bulletId)
      if (bullet) {
        bullet.current = bullet.original
        return
      }
    }
  }

  const acceptSuggestion = (id: string) => {
    recordHistory()
    const sug = state.value.suggestions.find(s => s.id === id)
    if (sug) {
      sug.status = 'accepted'
      updateBulletWithSuggestion(sug.bulletId, sug.suggested)
      saveToStorage()
    }
  }

  const editSuggestion = (id: string, customText: string) => {
    recordHistory()
    const sug = state.value.suggestions.find(s => s.id === id)
    if (sug && customText?.trim()) {
      sug.suggested = customText.trim()
      sug.status = 'edited'
      updateBulletWithSuggestion(sug.bulletId, customText.trim())
      saveToStorage()
    }
  }

  const skipSuggestion = (id: string) => {
    recordHistory()
    const sug = state.value.suggestions.find(s => s.id === id)
    if (sug) {
      sug.status = 'skipped'
      revertBulletToOriginal(sug.bulletId)
      saveToStorage()
    }
  }

  const revertSuggestion = (id: string) => {
    recordHistory()
    const sug = state.value.suggestions.find(s => s.id === id)
    if (sug) {
      sug.status = 'pending'
      revertBulletToOriginal(sug.bulletId)
      saveToStorage()
    }
  }

  const acceptAllRemaining = () => {
    recordHistory()
    for (const sug of state.value.suggestions) {
      if (sug.status === 'pending') {
        sug.status = 'accepted'
        updateBulletWithSuggestion(sug.bulletId, sug.suggested)
      }
    }
    saveToStorage()
  }

  const setHasUploaded = (val: boolean) => {
    recordHistory()
    state.value.hasUploaded = val
    saveToStorage()
  }

  const setFile = (fileName: string, targetRole?: string) => {
    recordHistory()
    state.value.fileName = fileName
    if (targetRole) {
      state.value.targetRole = targetRole
    }
    state.value.hasUploaded = true
    saveToStorage()
  }

  const setParsedResume = (data: {
    fileName: string
    targetRole: string
    candidateName?: string
    contactInfo?: string
    clearance?: string
    rawText?: string
    sections: ResumeSection[]
    suggestions: ResumeSuggestion[]
  }) => {
    recordHistory()
    state.value.fileName = data.fileName
    state.value.targetRole = data.targetRole
    if (data.candidateName) state.value.candidateName = data.candidateName
    if (data.contactInfo) state.value.contactInfo = data.contactInfo
    if (data.clearance) state.value.clearance = data.clearance
    if (data.rawText) state.value.rawText = data.rawText
    state.value.sections = data.sections
    state.value.suggestions = data.suggestions
    state.value.hasUploaded = true
    saveToStorage()
  }

  const setTargetRole = (role: string) => {
    recordHistory()
    state.value.targetRole = role
    saveToStorage()
  }

  // Write added keywords into the resume itself so they show on the resume
  // page, in the exported PDF, and in the score.
  const syncKeywordBullet = () => {
    const keywords = state.value.addedKeywords
    let section = state.value.sections.find(s => /skill|competenc/i.test(s.title))
    if (!section) {
      if (keywords.length === 0) return
      section = { id: 'skills', title: 'Core Competencies', bullets: [] }
      state.value.sections.push(section)
    }
    const existing = section.bullets.find(b => b.id === ADDED_KEYWORDS_BULLET_ID)
    if (keywords.length === 0) {
      section.bullets = section.bullets.filter(b => b.id !== ADDED_KEYWORDS_BULLET_ID)
    } else if (existing) {
      existing.current = keywords.join(' • ')
    } else {
      section.bullets.push({ id: ADDED_KEYWORDS_BULLET_ID, original: '', current: keywords.join(' • ') })
    }
  }

  const addKeywords = (newKeywords: string[]) => {
    recordHistory()
    for (const kw of newKeywords) {
      if (!state.value.addedKeywords.includes(kw)) {
        state.value.addedKeywords.push(kw)
      }
    }
    syncKeywordBullet()
    saveToStorage()
  }

  const saveJob = (job: SavedJob) => {
    recordHistory()
    const existingIdx = state.value.savedJobs.findIndex(j => j.id === job.id || j.title === job.title)
    if (existingIdx >= 0) {
      state.value.savedJobs[existingIdx] = job
    } else {
      state.value.savedJobs.push(job)
    }
    saveToStorage()
  }

  const removeSavedJob = (jobId: string) => {
    recordHistory()
    state.value.savedJobs = state.value.savedJobs.filter(j => j.id !== jobId)
    saveToStorage()
  }

  const resetResume = () => {
    recordHistory()
    state.value = createInitialState()
    saveToStorage()
  }

  const score = computed<ScoreResult>(() => {
    return calculateResumeScore(state.value)
  })

  const allReviewed = computed(() => {
    return state.value.suggestions.every(s => s.status !== 'pending')
  })

  return {
    state,
    fileName: computed(() => state.value.fileName),
    targetRole: computed(() => state.value.targetRole),
    hasUploaded: computed(() => state.value.hasUploaded),
    candidateName: computed(() => state.value.candidateName || 'VETERAN CANDIDATE'),
    contactInfo: computed(() => state.value.contactInfo || ''),
    clearance: computed(() => state.value.clearance || ''),
    rawText: computed(() => state.value.rawText || ''),
    sections: computed(() => state.value.sections),
    suggestions: computed(() => state.value.suggestions),
    addedKeywords: computed(() => state.value.addedKeywords),
    savedJobs: computed(() => state.value.savedJobs),
    history,
    canUndo,
    score,
    allReviewed,
    acceptSuggestion,
    editSuggestion,
    skipSuggestion,
    revertSuggestion,
    acceptAllRemaining,
    setHasUploaded,
    setFile,
    setParsedResume,
    setTargetRole,
    addKeywords,
    saveJob,
    removeSavedJob,
    resetResume,
    undo,
    loadFromStorage,
    saveToStorage
  }
}
