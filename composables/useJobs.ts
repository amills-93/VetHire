import rawJobs from '~/data/jobs.json'
import { useResume, type SavedJob } from '~/composables/useResume'

export interface JobPosting {
  id: string
  title: string
  company: string
  location: string
  salary: string
  type: string
  posted: string
  applicants: number
  url: string
  targetRole: string
  description: string
  requiredKeywords: string[]
}

export interface JobMatchDetail {
  job: JobPosting
  haveKeywords: string[]
  missingKeywords: string[]
  matchPercentage: number
  isSaved: boolean
}

export function useJobs() {
  const resumeStore = useResume()
  const jobs = useState<JobPosting[]>('all_jobs', () => rawJobs as JobPosting[])

  const getCombinedResumeText = (): string => {
    const bulletsText = resumeStore.sections.value.flatMap(s => s.bullets.map(b => b.current || b.original)).join(' ')
    const addedText = resumeStore.addedKeywords.value.join(' ')
    return `${bulletsText} ${addedText}`.toLowerCase()
  }

  const matchJob = (job: JobPosting): JobMatchDetail => {
    const text = getCombinedResumeText()
    const addedList = resumeStore.addedKeywords.value.map(k => k.toLowerCase())

    const haveKeywords: string[] = []
    const missingKeywords: string[] = []

    for (const kw of job.requiredKeywords) {
      const lowerKw = kw.toLowerCase()
      const isExplicitlyAdded = addedList.some(k => k.includes(lowerKw) || lowerKw.includes(k))
      const isInText = text.includes(lowerKw)

      let isMatched = isExplicitlyAdded || isInText

      if (!isMatched) {
        const tokens = lowerKw.split(/[\s/]+/).filter(t => t.length > 3)
        if (tokens.length > 0 && tokens.every(t => text.includes(t))) {
          isMatched = true
        }
      }

      if (isMatched) {
        haveKeywords.push(kw)
      } else {
        missingKeywords.push(kw)
      }
    }

    const ratio = job.requiredKeywords.length > 0
      ? haveKeywords.length / job.requiredKeywords.length
      : 0.5

    const basePercent = Math.round(ratio * 100)
    const matchPercentage = Math.max(35, Math.min(98, basePercent))

    const isSaved = resumeStore.savedJobs.value.some(j => j.id === job.id || j.title === job.title)

    return {
      job,
      haveKeywords,
      missingKeywords,
      matchPercentage,
      isSaved
    }
  }

  const rankedJobs = computed<JobMatchDetail[]>(() => {
    return jobs.value
      .map(j => matchJob(j))
      .sort((a, b) => b.matchPercentage - a.matchPercentage)
  })

  const recommendedJobs = computed<JobMatchDetail[]>(() => {
    const role = resumeStore.targetRole.value
    const filtered = rankedJobs.value.filter(item => item.job.targetRole === role)
    if (filtered.length >= 3) {
      return filtered
    }
    return rankedJobs.value
  })

  const getJobById = (id: string): JobPosting => {
    return jobs.value.find(j => j.id === id) || jobs.value[0]
  }

  const toggleSaveJob = (job: JobPosting, matchPercentage?: number) => {
    const existing = resumeStore.savedJobs.value.find(j => j.id === job.id || j.title === job.title)
    if (existing) {
      resumeStore.removeSavedJob(existing.id)
    } else {
      const savedItem: SavedJob = {
        id: job.id,
        title: job.title,
        company: job.company,
        location: job.location,
        salary: job.salary,
        match: matchPercentage ?? matchJob(job).matchPercentage,
        url: job.url
      }
      resumeStore.saveJob(savedItem)
    }
  }

  return {
    jobs,
    rankedJobs,
    recommendedJobs,
    matchJob,
    getJobById,
    toggleSaveJob
  }
}
