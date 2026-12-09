<template>
  <div class="min-h-screen bg-canvas flex flex-col font-mono text-black">
    <AppHeader />

    <main class="flex-1 max-w-4xl w-full mx-auto p-6 sm:p-12 flex flex-col justify-between">
      <div class="space-y-8">
        <h1 class="text-xl font-bold tracking-tight text-center">
          Upload your resume
        </h1>

        <div v-if="errorMessage" class="max-w-2xl mx-auto border border-vh-red-border bg-vh-red-tint text-vh-red p-4 text-xs flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="font-bold text-sm">&times;</span>
            <span>{{ errorMessage }}</span>
          </div>
          <button @click="errorMessage = ''" class="text-vh-red font-bold hover:underline cursor-pointer">
            Dismiss
          </button>
        </div>

        <div v-if="isLoading" class="max-w-md mx-auto bg-white border border-black p-8 text-center space-y-4">
          <div class="w-10 h-10 border-4 border-vh-green border-t-transparent rounded-full animate-spin mx-auto"></div>
          <div class="text-sm font-bold">{{ loadingMessage }}</div>
          <p class="text-xs text-neutral-500">Extracting military units, ranks, and operational duties...</p>
        </div>

        <div v-else-if="!parsedData" class="space-y-4 max-w-2xl mx-auto">
          <div
            @dragover.prevent="isDragging = true"
            @dragleave.prevent="isDragging = false"
            @drop.prevent="handleDrop"
            class="border-2 border-dashed border-black bg-transparent p-12 flex flex-col items-center justify-center text-center transition-colors"
            :class="isDragging ? 'bg-vh-green-light' : ''"
          >
            <input
              ref="fileInputRef"
              type="file"
              accept=".pdf,.docx,.txt"
              class="hidden"
              @change="handleFileChange"
            />

            <div class="text-black mb-4">
              <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v12m0-12l-4 4m4-4l4 4" />
              </svg>
            </div>

            <button
              type="button"
              @click="triggerFileInput"
              class="vh-btn-green px-6 py-2.5 text-sm font-medium tracking-wide shadow-none"
            >
              Select resume file
            </button>

            <span class="text-[11px] text-neutral-600 mt-2">
              PDF, DOCX or TXT &bull; max 2 MB
            </span>
          </div>

          <p class="text-xs text-vh-green text-center font-mono">
            Click the button above to select<br />and upload your resume!
          </p>

          <div class="text-center pt-2">
            <button
              @click="loadSampleResume"
              class="text-xs text-neutral-500 hover:text-black hover:underline cursor-pointer"
            >
              Try a sample military resume
            </button>
          </div>
        </div>

        <div v-else class="space-y-6 max-w-2xl mx-auto">
          <div class="border-2 border-vh-green bg-white p-6 flex flex-col items-center justify-center text-center space-y-2">
            <div class="text-black">
              <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div class="text-sm font-bold text-black">
              {{ currentFileName }}
            </div>
            <div class="text-xs text-neutral-500">
              {{ fileSizeText }}
            </div>
            <button
              @click="resetFile"
              class="text-xs text-vh-blue hover:underline pt-1 cursor-pointer"
            >
              Choose different file
            </button>
          </div>

          <div class="bg-white border border-vh-gray-border p-5 space-y-3">
            <div class="flex items-center justify-between border-b border-neutral-200 pb-2">
              <div class="text-xs font-bold uppercase tracking-wider text-black">
                Parsed Resume Preview
              </div>
              <div class="text-[11px] text-neutral-500">
                {{ parsedData.sections.length }} sections &bull; {{ totalBulletsCount }} items
              </div>
            </div>

            <div class="space-y-1 text-xs">
              <div class="font-bold text-black">{{ parsedData.candidateName }}</div>
              <div v-if="parsedData.contactLine" class="text-neutral-600 text-[11px]">{{ parsedData.contactLine }}</div>
              <div v-if="parsedData.clearanceLine" class="text-neutral-600 text-[11px]">{{ parsedData.clearanceLine }}</div>
            </div>

            <div class="bg-neutral-50 border border-neutral-200 p-3 max-h-40 overflow-y-auto text-xs text-neutral-700 whitespace-pre-wrap leading-relaxed font-mono">
              {{ previewSnippet }}
            </div>

            <div class="pt-1 text-center">
              <span class="text-xs font-bold text-black">
                Is this the right file?
              </span>
            </div>
          </div>

          <div class="space-y-3 text-center">
            <h2 class="text-xs font-bold text-black">
              What kind of civilian job are you aiming for?
            </h2>

            <div class="space-y-2 max-w-md mx-auto text-xs">
              <div class="flex flex-col sm:flex-row gap-2">
                <label
                  v-for="job in ['IT / Cybersecurity Management', 'Project Management']"
                  :key="job"
                  class="flex-1 border p-2.5 flex items-center gap-2 cursor-pointer transition-colors"
                  :class="selectedTarget === job ? 'border-black bg-white font-bold' : 'border-vh-gray-border bg-white hover:border-black'"
                >
                  <input
                    type="radio"
                    name="targetJob"
                    :value="job"
                    v-model="selectedTarget"
                    class="accent-vh-green"
                  />
                  <span>{{ job }}</span>
                </label>
              </div>

              <div class="flex flex-col sm:flex-row gap-2">
                <label
                  v-for="job in ['Teaching & Training', 'Network Engineering']"
                  :key="job"
                  class="flex-1 border p-2.5 flex items-center gap-2 cursor-pointer transition-colors"
                  :class="selectedTarget === job ? 'border-black bg-white font-bold' : 'border-vh-gray-border bg-white hover:border-black'"
                >
                  <input
                    type="radio"
                    name="targetJob"
                    :value="job"
                    v-model="selectedTarget"
                    class="accent-vh-green"
                  />
                  <span>{{ job }}</span>
                </label>
              </div>

              <div>
                <label
                  class="w-full border p-2.5 flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  :class="selectedTarget === 'Not sure yet, show me options' ? 'border-black bg-white font-bold' : 'border-vh-gray-border bg-white hover:border-black'"
                >
                  <input
                    type="radio"
                    name="targetJob"
                    value="Not sure yet, show me options"
                    v-model="selectedTarget"
                    class="accent-vh-green"
                  />
                  <span>Not sure yet, show me options</span>
                </label>
              </div>
            </div>

            <div class="pt-2">
              <button
                @click="uploadAndAnalyze"
                class="px-8 py-2.5 text-sm font-medium transition-colors cursor-pointer text-center"
                :class="selectedTarget ? 'bg-vh-green hover:bg-vh-green-hover text-white' : 'bg-vh-gray text-white'"
              >
                Confirm & Analyze Resume
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="pt-12">
        <NuxtLink
          to="/"
          class="vh-btn-white inline-flex items-center gap-1.5"
        >
          &larr; Go back
        </NuxtLink>
      </div>
    </main>
  </div>
</template>

<script setup>
import { useResume } from '~/composables/useResume'
import { parseResumeFile, parseRawResumeText } from '~/utils/parseResume'
import { generateSuggestions } from '~/utils/suggest'

useHead({
  title: 'VetHire - Upload your resume'
})

const resumeStore = useResume()
const router = useRouter()

const fileInputRef = ref(null)
const isDragging = ref(false)
const isLoading = ref(false)
const loadingMessage = ref('Analyzing document...')
const errorMessage = ref('')

const currentFileName = ref('')
const fileSizeText = ref('')
const parsedData = ref(null)
const selectedTarget = ref(resumeStore.targetRole.value || 'IT / Cybersecurity Management')

const totalBulletsCount = computed(() => {
  if (!parsedData.value) return 0
  return parsedData.value.sections.reduce((acc, s) => acc + (s.bullets?.length || 0), 0)
})

const previewSnippet = computed(() => {
  if (!parsedData.value?.rawText) return ''
  return parsedData.value.rawText.slice(0, 500) + (parsedData.value.rawText.length > 500 ? '...' : '')
})

const triggerFileInput = () => {
  fileInputRef.value?.click()
}

const validateAndProcessFile = async (file) => {
  errorMessage.value = ''

  if (!file) return

  const allowedExtensions = ['txt', 'docx', 'pdf']
  const ext = file.name.split('.').pop()?.toLowerCase() || ''

  if (!allowedExtensions.includes(ext)) {
    errorMessage.value = `Unsupported file type (.${ext}). Please select a .pdf, .docx, or .txt file.`
    return
  }

  const maxSizeBytes = 2 * 1024 * 1024
  if (file.size > maxSizeBytes) {
    errorMessage.value = `File size exceeds the 2 MB limit (${(file.size / (1024 * 1024)).toFixed(2)} MB).`
    return
  }

  if (file.size === 0) {
    errorMessage.value = 'The selected file is empty.'
    return
  }

  isLoading.value = true
  loadingMessage.value = `Extracting text from ${file.name}...`

  try {
    const result = await parseResumeFile(file)
    currentFileName.value = file.name
    fileSizeText.value = `${(file.size / 1024).toFixed(1)} KB · ${ext.toUpperCase()}`
    parsedData.value = result
  } catch (err) {
    errorMessage.value = err?.message || 'Failed to parse resume document.'
    parsedData.value = null
  } finally {
    isLoading.value = false
  }
}

const handleDrop = (e) => {
  isDragging.value = false
  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
    validateAndProcessFile(e.dataTransfer.files[0])
  }
}

const handleFileChange = (e) => {
  if (e.target.files && e.target.files[0]) {
    validateAndProcessFile(e.target.files[0])
  }
}

const loadSampleResume = async () => {
  errorMessage.value = ''
  isLoading.value = true
  loadingMessage.value = 'Loading sample military resume...'

  try {
    let rawText = ''
    try {
      rawText = await $fetch('/sample_military_resume.txt', { responseType: 'text' })
    } catch {
      rawText = `JOHN DOE
San Antonio, TX | (555) 123-4567 | john.doe@email.com
Security Clearance: Active Top Secret / SCI Eligible

PROFESSIONAL SUMMARY
Experienced First Sergeant and Operations NCOIC with 12 years of demonstrated leadership directing complex operations, logistical readiness, and cross-functional teams in high-tempo CONUS and OCONUS environments. Proven record managing S-3 operational planning, inventory audits, and organizational workforce development.

PROFESSIONAL EXPERIENCE
First Sergeant / Operations NCOIC | US Army
Fort Cavazos, TX & OCONUS | 2018 – Present
* Commanded a company-sized element of 140 subordinates, directing operational logistics and mission readiness.
* Served as lead S-3 operations planner for 4 multi-national exercises, authoring OPORD directives and contingency COAs.
* Supervised troops during high-threat combat deployments, maintaining 100% accountability of all assigned weapons and equipment on company hand receipt valued at $18M.
* Enforced discipline and conducted quarterly NCOER performance evaluations for 22 junior NCOs and specialists.
* Tasked with overseeing routine PMCS for a fleet of 45 tactical vehicles, reducing equipment non-mission-capable rates by 22%.
* Handled logistics coordination with CIF and managed TDY travel vouchers with zero audit findings.
* Instituted post-mission AAR protocols, identifying key bottlenecks and improving convoy delivery turnaround times by 35%.

Platoon Sergeant / Squad Leader | US Army
Fort Campbell, KY | 2014 – 2018
* Responsible for daily accountability and physical training of 38 soldiers.
* Counseled subordinates on professional development, resulting in a 40% advancement rate.
* Managed hazardous materials and sensitive communications equipment (SIPRNET/C4ISR) under strict ROE protocols.
* Duties included coordinating warehouse supply distribution across 3 remote sites.`
    }

    currentFileName.value = 'sample_military_resume.txt'
    fileSizeText.value = '1.8 KB · TXT'
    parsedData.value = parseRawResumeText(rawText)
  } catch (err) {
    errorMessage.value = 'Failed to load sample resume.'
  } finally {
    isLoading.value = false
  }
}

const resetFile = () => {
  parsedData.value = null
  currentFileName.value = ''
  fileSizeText.value = ''
  errorMessage.value = ''
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
  }
}

const uploadAndAnalyze = () => {
  if (!parsedData.value) return

  isLoading.value = true
  loadingMessage.value = 'Generating civilian translation suggestions...'

  const targetRole = selectedTarget.value || 'IT / Cybersecurity Management'
  const suggestions = generateSuggestions(parsedData.value.sections, targetRole)

  resumeStore.setParsedResume({
    fileName: currentFileName.value || 'Resume_Military.pdf',
    targetRole,
    candidateName: parsedData.value.candidateName,
    contactInfo: parsedData.value.contactLine,
    clearance: parsedData.value.clearanceLine,
    rawText: parsedData.value.rawText,
    sections: parsedData.value.sections,
    suggestions
  })

  router.push('/review')
}
</script>
