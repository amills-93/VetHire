<template>
  <div class="min-h-screen bg-canvas flex flex-col font-mono text-black">
    <AppHeader />

    <div
      v-if="toastMessage"
      class="w-full bg-vh-green text-white py-2 px-4 text-center text-xs font-mono flex items-center justify-center gap-3 transition-all"
    >
      <span>{{ toastMessage }}</span>
      <button @click="toastMessage = ''" class="text-white hover:text-black cursor-pointer">&times;</button>
    </div>

    <main class="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8 flex flex-col justify-between space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black pb-4">
        <div>
          <h1 class="text-xl font-bold tracking-tight">
            Compare to Job Listing
          </h1>
          <p class="text-xs text-neutral-600 mt-0.5">
            Evaluating ATS keyword alignment and skills parity for <span class="font-bold text-black">{{ activeJob.title }}</span>
          </p>
        </div>

        <div class="flex items-center gap-2">
          <NuxtLink
            to="/jobs"
            class="vh-btn-white py-2 px-4 text-xs font-bold"
          >
            &larr; Browse All Recommended Jobs
          </NuxtLink>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <div class="space-y-6">
          <div class="bg-white border-2 border-black p-6 space-y-4">
            <div class="flex items-start justify-between gap-3">
              <div>
                <span class="text-[10px] uppercase tracking-wider bg-neutral-100 text-neutral-700 px-2 py-0.5 font-bold">
                  {{ activeJob.targetRole }}
                </span>
                <h2 class="text-base font-bold text-black mt-2 leading-snug">
                  {{ activeJob.title }}
                </h2>
                <p class="text-xs text-neutral-600 mt-0.5">
                  {{ activeJob.company }} &bull; {{ activeJob.location }}
                </p>
                <p class="text-[11px] text-neutral-500 mt-0.5">
                  {{ activeJob.salary }} &bull; {{ activeJob.type }} &bull; Posted {{ activeJob.posted }} &bull; {{ activeJob.applicants }} applicants
                </p>
              </div>

              <button
                @click="toggleSave"
                class="px-3 py-1 text-xs border font-bold transition-colors cursor-pointer shrink-0"
                :class="isSaved ? 'bg-vh-green text-white border-vh-green' : 'bg-white text-black border-black hover:bg-neutral-100'"
              >
                {{ isSaved ? 'Saved &check;' : 'Save job' }}
              </button>
            </div>

            <p class="text-xs text-neutral-700 leading-relaxed pt-1">
              {{ activeJob.description }}
            </p>

            <div class="flex flex-wrap items-center gap-2 pt-2">
              <span class="bg-vh-green-light text-vh-green text-[10px] px-2.5 py-0.5 font-medium">
                Actively hiring
              </span>
              <span class="bg-vh-blue-light text-vh-blue text-[10px] px-2.5 py-0.5 font-medium">
                Recruiter active this week
              </span>
            </div>

            <div class="pt-3 border-t border-neutral-200 flex flex-col sm:flex-row gap-2.5">
              <button
                @click="applyToJob"
                class="flex-1 vh-btn-green py-2 px-4 text-xs font-bold"
              >
                Apply for Position &rarr;
              </button>
              <a
                :href="activeJob.url"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center justify-center gap-1.5 bg-white border border-black hover:bg-neutral-100 text-black py-2 px-4 text-xs font-bold transition-colors cursor-pointer"
              >
                <span>View Original Posting</span>
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            </div>
          </div>

          <div class="bg-white border border-vh-gray-border p-5 space-y-3">
            <div class="flex items-center justify-between border-b border-neutral-200 pb-2">
              <span class="text-xs font-bold uppercase tracking-wider text-black">
                Analyze Another Listing via URL
              </span>
              <span class="text-[10px] text-neutral-500">Secondary option</span>
            </div>

            <div class="space-y-2">
              <label class="text-[11px] font-bold text-black block">
                Job posting URL:
              </label>
              <input
                type="text"
                v-model="customUrlInput"
                placeholder="https://www.linkedin.com/jobs/view/..."
                class="w-full bg-white border border-black p-2.5 text-xs font-mono outline-none focus:ring-1 focus:ring-black"
                :class="urlErrorMessage ? 'border-vh-red' : ''"
              />
              <p v-if="urlErrorMessage" class="text-[11px] text-vh-red">
                {{ urlErrorMessage }}
              </p>
              <p v-if="urlSuccessMessage" class="text-[11px] text-vh-green font-bold">
                {{ urlSuccessMessage }}
              </p>
              <button
                @click="analyzeCustomUrl"
                class="w-full bg-black hover:bg-neutral-800 text-white py-2 text-xs font-bold transition-colors cursor-pointer"
              >
                Analyze job posting
              </button>
            </div>
          </div>
        </div>

        <div class="bg-white border-2 border-black p-6 sm:p-8 space-y-6">
          <div class="text-xs font-bold text-center text-black uppercase tracking-wider">
            Job match &bull; {{ activeJob.title }}
          </div>

          <div class="max-w-md mx-auto">
            <ScoreGauge :score="matchDetail.matchPercentage" :show-score-label="false" />
          </div>

          <h2 class="text-xl font-bold text-center text-black">
            {{ matchDetail.matchPercentage }}% Match!
          </h2>

          <div class="border border-black p-5 space-y-5 text-xs">
            <h3 class="font-bold text-center text-sm text-black border-b border-neutral-200 pb-2">
              ATS Keyword Alignment
            </h3>

            <div class="space-y-2">
              <div class="text-[10px] text-neutral-500 uppercase tracking-wider text-center">
                Already on your resume ({{ matchDetail.haveKeywords.length }} found)
              </div>
              <div class="flex flex-wrap justify-center gap-1.5">
                <span
                  v-for="keyword in matchDetail.haveKeywords"
                  :key="keyword"
                  class="border border-vh-green text-vh-green px-2 py-0.5 text-[11px] font-medium inline-flex items-center gap-1 bg-vh-green-light"
                >
                  &check; <AcronymTooltip :term="keyword" />
                </span>
              </div>
            </div>

            <div class="space-y-2 pt-2">
              <div class="text-[10px] text-neutral-500 uppercase tracking-wider text-center">
                Missing from your resume (Select to add)
              </div>
              
              <div v-if="matchDetail.missingKeywords.length === 0" class="text-center text-vh-green font-bold text-xs py-1">
                &check; All required role keywords are present on your resume!
              </div>

              <div v-else class="space-y-2 max-w-sm mx-auto">
                <label
                  v-for="keyword in matchDetail.missingKeywords"
                  :key="keyword"
                  class="flex items-center gap-2 p-2 border transition-colors cursor-pointer"
                  :class="selectedKeywordsToAdd.includes(keyword) ? 'border-black bg-vh-green-light' : 'border-neutral-200 bg-white hover:border-black'"
                >
                  <input
                    type="checkbox"
                    :value="keyword"
                    v-model="selectedKeywordsToAdd"
                    class="accent-vh-green cursor-pointer"
                  />
                  <span class="text-xs font-medium">
                    <AcronymTooltip :term="keyword" />
                  </span>
                </label>
              </div>
            </div>

            <div class="space-y-2 pt-2 text-[11px] text-neutral-800 leading-relaxed border-t border-neutral-200">
              <div class="font-bold text-black">Military Transition Alignment Notes:</div>
              <p>&bull; Your compliance and governance tasks translate to "ITIL change management."</p>
              <p>&bull; Coordinating circuit orders and equipment contracts counts as "vendor management."</p>
              <p>&bull; Managing departmental equipment allocations is "budget planning."</p>
            </div>
          </div>

          <div v-if="matchDetail.missingKeywords.length > 0" class="space-y-3">
            <div class="flex items-center justify-between text-xs">
              <button
                @click="showPreviewModal = !showPreviewModal"
                class="text-vh-blue hover:underline font-bold cursor-pointer"
              >
                {{ showPreviewModal ? 'Hide preview ▲' : 'Preview where keywords will go in resume ▼' }}
              </button>
              <span class="text-[11px] text-neutral-500">
                {{ selectedKeywordsToAdd.length }} of {{ matchDetail.missingKeywords.length }} selected
              </span>
            </div>

            <div v-if="showPreviewModal" class="bg-neutral-50 border border-neutral-300 p-4 space-y-2 text-xs font-mono">
              <div class="font-bold text-black border-b border-neutral-200 pb-1">
                Preview: Core Competencies Excerpt
              </div>
              <p class="text-neutral-700 leading-relaxed">
                RMF &bull; Enterprise Network Operations &bull; Incident Response &bull;
                <span
                  v-for="kw in selectedKeywordsToAdd"
                  :key="kw"
                  class="bg-vh-green text-white px-1.5 py-0.5 mx-0.5 font-bold"
                >
                  + {{ kw }}
                </span>
              </p>
              <div class="text-[11px] text-neutral-500 pt-1">
                Keywords will be added to your active resume skills inventory and factored into all role rankings.
              </div>
            </div>

            <div class="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
              <button
                @click="confirmAddKeywords"
                :disabled="selectedKeywordsToAdd.length === 0"
                class="w-full sm:w-auto px-6 py-2.5 text-xs font-bold transition-colors cursor-pointer text-center"
                :class="selectedKeywordsToAdd.length > 0 ? 'bg-vh-green hover:bg-vh-green-hover text-white' : 'bg-neutral-300 text-neutral-600 cursor-not-allowed'"
              >
                Add selected keywords to resume
              </button>

              <button
                v-if="canUndo"
                @click="undoLastAction"
                class="w-full sm:w-auto bg-white border border-neutral-400 hover:border-black text-black px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer text-center"
              >
                Undo
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="pt-8 flex items-center justify-between">
        <NuxtLink
          to="/"
          class="vh-btn-white inline-flex items-center gap-1.5 text-xs"
        >
          &larr; Go back to Dashboard
        </NuxtLink>

        <NuxtLink
          to="/resume"
          class="text-xs text-vh-blue hover:underline font-bold"
        >
          View updated resume &rarr;
        </NuxtLink>
      </div>
    </main>
  </div>
</template>

<script setup>
import { useJobs } from '~/composables/useJobs'
import { useResume } from '~/composables/useResume'
import AcronymTooltip from '~/components/AcronymTooltip.vue'

useHead({
  title: 'VetHire - Compare to a Job Listing'
})

const route = useRoute()
const { getJobById, matchJob, toggleSaveJob } = useJobs()
const resumeStore = useResume()
const { canUndo, undo } = resumeStore

const activeJobId = computed(() => {
  return String(route.query.id || 'job-1')
})

const activeJob = computed(() => {
  return getJobById(activeJobId.value)
})

const matchDetail = computed(() => {
  return matchJob(activeJob.value)
})

const isSaved = computed(() => {
  return matchDetail.value.isSaved
})

const selectedKeywordsToAdd = ref([])
const showPreviewModal = ref(false)
const toastMessage = ref('')
const customUrlInput = ref('')
const urlErrorMessage = ref('')
const urlSuccessMessage = ref('')

watch(
  () => matchDetail.value.missingKeywords,
  (missing) => {
    selectedKeywordsToAdd.value = selectedKeywordsToAdd.value.filter(k => missing.includes(k))
  },
  { immediate: true }
)

const toggleSave = () => {
  toggleSaveJob(activeJob.value, matchDetail.value.matchPercentage)
}

const applyToJob = () => {
  toastMessage.value = `Opening application for ${activeJob.value.title} at ${activeJob.value.company}...`
  window.open(activeJob.value.url, '_blank', 'noopener,noreferrer')
}

const confirmAddKeywords = () => {
  if (selectedKeywordsToAdd.value.length === 0) return
  resumeStore.addKeywords(selectedKeywordsToAdd.value)
  toastMessage.value = `Successfully added ${selectedKeywordsToAdd.value.length} keywords to your resume!`
  showPreviewModal.value = false
}

const undoLastAction = () => {
  undo()
  toastMessage.value = 'Reverted previous keyword additions.'
}

const analyzeCustomUrl = () => {
  urlErrorMessage.value = ''
  urlSuccessMessage.value = ''

  const trimmed = customUrlInput.value.trim()
  if (!trimmed) {
    urlErrorMessage.value = 'Please enter a job posting URL.'
    return
  }

  const isValidUrl = /^(https?:\/\/)?([\w.-]+)\.([a-z]{2,})(\/.*)?$/i.test(trimmed)
  if (!isValidUrl) {
    urlErrorMessage.value = 'Please enter a valid URL (e.g. https://www.linkedin.com/jobs/view/4012876543).'
    return
  }

  urlSuccessMessage.value = `Successfully extracted job parameters from: ${trimmed}`
}
</script>
