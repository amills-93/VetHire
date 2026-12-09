<template>
  <div class="min-h-screen bg-canvas flex flex-col font-mono text-black">
    <AppHeader />

    <div
      v-if="showDownloadToast"
      class="w-full bg-vh-green text-white py-2 px-4 text-center text-xs font-mono flex items-center justify-center gap-3 transition-all"
    >
      <span>Downloaded {{ downloadFileName }} &bull; saved to your profile</span>
      <button @click="showDownloadToast = false" class="text-white hover:text-black cursor-pointer">&times;</button>
    </div>

    <main class="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-8 space-y-6">
      <div class="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-black pb-4">
        <div>
          <h1 class="text-xl font-bold tracking-tight">
            My Civilianized Resume
          </h1>
          <p class="text-xs text-neutral-600 mt-0.5">
            Target Role: <span class="font-bold text-black">{{ targetRole }}</span>
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button
            @click="downloadResume"
            class="vh-btn-green py-2 px-4 text-xs font-bold"
          >
            Export PDF
          </button>
          <NuxtLink
            to="/review"
            class="vh-btn-white py-2 px-4 text-xs font-bold"
          >
            Review Feedback
          </NuxtLink>
          <NuxtLink
            to="/compare"
            class="bg-white border border-vh-green hover:bg-vh-green-light text-vh-green py-2 px-4 text-xs font-bold transition-colors"
          >
            Compare to Job
          </NuxtLink>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        <div class="lg:col-span-3 bg-white border border-black p-8 space-y-6 shadow-sm">
          <div class="text-center pb-4 border-b border-neutral-200">
            <h2 class="text-lg font-bold text-black tracking-tight">
              {{ displayCandidateName }}
            </h2>
            <p v-if="displayContactLine" class="text-xs text-neutral-600 mt-1">
              {{ displayContactLine }}
            </p>
            <p v-if="displayClearanceLine" class="text-xs text-neutral-600 mt-0.5">
              {{ displayClearanceLine }}
            </p>
          </div>

          <div
            v-for="section in sections"
            :key="section.id"
            class="space-y-3"
          >
            <div class="border-b border-neutral-300 pb-1 flex items-center justify-between">
              <h3 class="text-xs font-bold text-black uppercase tracking-wider">
                {{ section.title }}
              </h3>
            </div>

            <div class="space-y-2 text-xs leading-relaxed">
              <div
                v-for="bullet in section.bullets"
                :key="bullet.id"
                class="p-2 transition-colors rounded-none"
                :class="isModified(bullet) ? 'bg-vh-green-light border-l-2 border-vh-green' : 'text-neutral-800'"
              >
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <span v-if="section.id !== 'profile' && section.id !== 'summary' && !bullet.original.includes('|')">&bull; </span>
                    <span :class="isModified(bullet) ? 'font-medium text-black' : ''">{{ bullet.current || bullet.original }}</span>
                  </div>
                  <span
                    v-if="isModified(bullet)"
                    class="text-[9px] font-bold uppercase tracking-wider text-vh-green shrink-0 bg-white border border-vh-green px-1.5 py-0.5"
                  >
                    Civilianized
                  </span>
                </div>

                <div
                  v-if="showOriginalDiff && isModified(bullet)"
                  class="mt-1 pt-1 border-t border-vh-green-subtle text-[11px] text-neutral-500 italic"
                >
                  Original: {{ bullet.original || "(new — added from job match)" }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="space-y-4">
          <div class="bg-white border border-black p-5 space-y-4 text-center">
            <h3 class="text-xs font-bold uppercase tracking-wider text-black">
              Resume Readiness
            </h3>
            <ScoreGauge :score="score.total" :show-score-label="true" />
            <div class="text-xs font-bold text-vh-green pt-2">
              Score: {{ score.total }} / 100
            </div>
            <p class="text-[11px] text-neutral-600">
              {{ score.grade }}
            </p>
          </div>

          <div class="bg-white border border-vh-gray-border p-4 space-y-3 text-xs">
            <div class="font-bold border-b border-neutral-200 pb-1">
              Display Options
            </div>
            <label class="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                v-model="showOriginalDiff"
                class="accent-vh-green"
              />
              <span>Show original text diff</span>
            </label>
            <div class="text-[11px] text-neutral-500 pt-1">
              {{ modifiedBulletsCount }} civilian translations applied.
            </div>
          </div>

          <NuxtLink
            to="/"
            class="vh-btn-white w-full py-2 text-xs flex items-center justify-center gap-1.5"
          >
            &larr; Back to Dashboard
          </NuxtLink>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { useResume } from '~/composables/useResume'
import { useUser } from '~/composables/useUser'
import { exportResumeToPdf } from '~/utils/exportResume'

useHead({
  title: 'VetHire - My Resume'
})

const { name, firstName, lastName, email } = useUser()
const resumeStore = useResume()
const {
  sections,
  score,
  targetRole,
  candidateName,
  contactInfo,
  clearance
} = resumeStore

const showDownloadToast = ref(false)
const showOriginalDiff = ref(false)

const displayCandidateName = computed(() => {
  if (candidateName.value && candidateName.value !== 'VETERAN CANDIDATE') {
    return candidateName.value
  }
  return `MSGT (E-7) ${name.value.toUpperCase()}, USAF`
})

const displayContactLine = computed(() => {
  if (contactInfo.value) {
    return contactInfo.value
  }
  return `San Antonio, TX | (210) 555-0133 | ${email.value}`
})

const displayClearanceLine = computed(() => {
  if (clearance.value) {
    return clearance.value
  }
  return 'TS/SCI w/ CI Poly | 18 YOS | Retirement eff. 1 Mar 27'
})

const downloadFileName = computed(() => {
  const baseName = (candidateName.value && candidateName.value !== 'VETERAN CANDIDATE')
    ? candidateName.value.replace(/[^a-zA-Z0-9]+/g, '_')
    : `${lastName.value}_${firstName.value}`
  return `${baseName}_Civilian_Resume.pdf`
})

const isModified = (bullet) => {
  return bullet.current && bullet.current !== bullet.original
}

const modifiedBulletsCount = computed(() => {
  let count = 0
  for (const s of sections.value) {
    for (const b of s.bullets) {
      if (isModified(b)) count++
    }
  }
  return count
})

const downloadResume = () => {
  showDownloadToast.value = true
  exportResumeToPdf({
    fileName: downloadFileName.value,
    candidateName: displayCandidateName.value,
    contactLine: displayContactLine.value,
    clearanceLine: displayClearanceLine.value,
    sections: sections.value,
    scoreTotal: score.value.total
  })
}
</script>
