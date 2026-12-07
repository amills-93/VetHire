<template>
  <div class="min-h-screen bg-canvas flex flex-col font-mono text-black">
    <AppHeader />

    <div
      v-if="showDownloadToast"
      class="w-full bg-vh-green text-white py-2 px-4 text-center text-xs font-mono flex items-center justify-center gap-3 transition-all"
    >
      <span>Downloaded {{ downloadFileName }} &bull; saved to your profile</span>
      <button @click="showDownloadToast = false" class="text-white hover:text-black">&times;</button>
    </div>

    <main class="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8 flex flex-col justify-between">
      <div class="flex flex-col lg:flex-row items-start gap-4">
        
        <div class="flex-1 w-full bg-white border border-black p-6 space-y-5 shadow-none">
          <div class="text-center pb-2 border-b border-neutral-200">
            <h1 class="text-base font-bold text-black tracking-tight">
              {{ displayCandidateName }}
            </h1>
            <p v-if="displayContactLine" class="text-[11px] text-neutral-600 mt-0.5">
              {{ displayContactLine }}
            </p>
            <p v-if="displayClearanceLine" class="text-[11px] text-neutral-600">
              {{ displayClearanceLine }}
            </p>
          </div>

          <div
            v-for="section in sections"
            :key="section.id"
            class="space-y-2"
          >
            <h2 class="text-xs font-bold text-black uppercase mb-1">
              {{ section.title }}
            </h2>

            <div class="space-y-2 text-xs">
              <div
                v-for="bullet in section.bullets"
                :key="bullet.id"
                class="transition-colors"
                :class="getBulletClass(bullet)"
              >
                <div class="flex items-start justify-between gap-2">
                  <span class="leading-relaxed">
                    <span v-if="section.id !== 'profile' && section.id !== 'summary' && !bullet.original.includes('|')">&bull; </span>
                    {{ getBulletDisplayText(bullet) }}
                  </span>
                  <span
                    v-if="getSuggestionForBullet(bullet.id)"
                    class="w-4 h-4 text-white text-[10px] font-bold flex items-center justify-center shrink-0 cursor-pointer"
                    :class="getBadgeClass(bullet.id)"
                    @click="selectSuggestionByBullet(bullet.id)"
                  >
                    {{ getSuggestionIndex(bullet.id) + 1 }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="hidden lg:flex flex-col gap-2 pt-24 shrink-0">
          <button
            @click="prevSuggestion"
            class="w-9 h-9 bg-white border border-black hover:bg-neutral-100 flex items-center justify-center font-bold text-sm cursor-pointer"
            aria-label="Previous suggestion"
          >
            &uarr;
          </button>
          <button
            @click="nextSuggestion"
            class="w-9 h-9 bg-white border border-black hover:bg-neutral-100 flex items-center justify-center font-bold text-sm cursor-pointer"
            aria-label="Next suggestion"
          >
            &darr;
          </button>
        </div>

        <div class="flex-1 w-full bg-white border border-black p-6 space-y-6">
          <div v-if="!allReviewed && suggestions.length > 0" class="space-y-5">
            <div class="flex items-center justify-between">
              <h2 class="text-base font-bold text-black">
                Suggested feedback
              </h2>
              <span class="text-xs text-neutral-600">
                {{ activeSuggestionIndex + 1 }} of {{ suggestions.length }}
              </span>
            </div>

            <div class="flex gap-1.5 h-1.5 w-full">
              <div
                v-for="(sug, idx) in suggestions"
                :key="sug.id || idx"
                class="flex-1 transition-colors"
                :class="isAccepted(sug) ? 'bg-vh-green' : (idx === activeSuggestionIndex ? 'bg-vh-yellow-border' : 'bg-neutral-200')"
              ></div>
            </div>

            <div class="text-center">
              <span class="border border-vh-yellow-border px-3 py-1 text-xs text-black font-medium inline-block">
                {{ currentSuggestion?.category }}
              </span>
            </div>

            <div class="space-y-1 text-center">
              <div class="text-[10px] text-neutral-500 uppercase tracking-wider">ORIGINAL</div>
              <div class="bg-vh-red-light p-3 text-xs text-black text-left leading-relaxed">
                {{ currentSuggestion?.original }}
              </div>
            </div>

            <div class="space-y-1 text-center">
              <div class="text-[10px] text-neutral-500 uppercase tracking-wider">SUGGESTED</div>
              <div class="bg-vh-green-light p-3 text-xs text-black text-left leading-relaxed">
                {{ currentSuggestion?.suggested }}
              </div>
            </div>

            <p class="text-[11px] text-neutral-600 leading-relaxed">
              <span class="font-bold text-black">Why:</span> {{ currentSuggestion?.why }}
            </p>

            <div class="flex items-center justify-center gap-3 pt-2">
              <button
                @click="acceptCurrentSuggestion"
                class="vh-btn-green px-6 py-2 text-xs font-bold"
              >
                Accept
              </button>
              <button
                @click="editCurrentSuggestion"
                class="vh-btn-white px-6 py-2 text-xs"
              >
                Edit
              </button>
              <button
                @click="skipCurrentSuggestion"
                class="bg-white border border-neutral-400 hover:border-black text-neutral-600 hover:text-black px-6 py-2 text-xs transition-colors cursor-pointer"
              >
                Skip
              </button>
              <button
                v-if="canUndo"
                @click="undoLastAction"
                class="bg-white border border-neutral-400 hover:border-black text-black px-4 py-2 text-xs transition-colors cursor-pointer"
                title="Undo last action"
              >
                Undo
              </button>
            </div>

            <div class="text-center text-xs text-vh-blue-dark font-bold">
              Score: {{ score.total }} &rarr; {{ potentialScore }} if accepted
            </div>
          </div>

          <div v-else class="py-4 space-y-6 text-center">
            <h2 class="text-base font-bold text-black">
              All suggestions reviewed!
            </h2>

            <div class="max-w-md mx-auto pt-2">
              <ScoreGauge :score="score.total" :show-score-label="true" />
            </div>

            <div class="text-sm font-bold text-vh-blue-dark pt-6">
              Your score is {{ score.total }} / 100 &bull; {{ score.grade }}
            </div>

            <div class="space-y-3 max-w-sm mx-auto pt-2">
              <button
                @click="downloadResume"
                class="w-full vh-btn-green py-2.5 text-xs font-bold"
              >
                Export corrected resume (PDF)
              </button>

              <NuxtLink
                to="/resume"
                class="block w-full bg-white border border-black hover:bg-neutral-100 text-black py-2.5 text-xs font-bold transition-colors text-center"
              >
                View my updated resume
              </NuxtLink>

              <NuxtLink
                to="/compare"
                class="block w-full bg-white border border-vh-green hover:bg-vh-green-light text-vh-green py-2.5 text-xs font-bold transition-colors text-center"
              >
                Compare to a Job Listing
              </NuxtLink>
            </div>
          </div>

        </div>
      </div>

      <div class="pt-8">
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
import { useUser } from '~/composables/useUser'
import { exportResumeToPdf } from '~/utils/exportResume'

useHead({
  title: 'VetHire - Review & Feedback'
})

const { name, firstName, lastName, email } = useUser()
const resumeStore = useResume()
const {
  sections,
  suggestions,
  score,
  canUndo,
  candidateName,
  contactInfo,
  clearance,
  acceptSuggestion,
  editSuggestion,
  skipSuggestion,
  undo,
  setHasUploaded
} = resumeStore

const showDownloadToast = ref(false)
const allReviewed = ref(false)
const activeSuggestionIndex = ref(0)

onMounted(() => {
  const firstPending = suggestions.value.findIndex(s => s.status === 'pending')
  if (firstPending >= 0) {
    activeSuggestionIndex.value = firstPending
  }
})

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
  return `${baseName}_Resume_Civilian.pdf`
})

const isAccepted = (sug) => {
  return sug?.status === 'accepted' || sug?.status === 'edited'
}

const getSuggestionForBullet = (bulletId) => {
  return suggestions.value.find(s => s.bulletId === bulletId)
}

const getSuggestionIndex = (bulletId) => {
  return suggestions.value.findIndex(s => s.bulletId === bulletId)
}

const getBulletDisplayText = (bullet) => {
  const sug = getSuggestionForBullet(bullet.id)
  if (sug && isAccepted(sug)) {
    return sug.suggested
  }
  return bullet.current || bullet.original
}

const getBulletClass = (bullet) => {
  const sug = getSuggestionForBullet(bullet.id)
  if (!sug) return 'p-1 text-neutral-800'

  const idx = getSuggestionIndex(bullet.id)
  if (idx === activeSuggestionIndex.value) {
    return 'p-2.5 border-2 border-vh-yellow-border bg-white'
  }
  if (isAccepted(sug)) {
    return 'p-2.5 bg-vh-green-light'
  }
  return 'p-2.5 bg-vh-red-light'
}

const getBadgeClass = (bulletId) => {
  const idx = getSuggestionIndex(bulletId)
  if (idx === activeSuggestionIndex.value) {
    return 'bg-vh-yellow-border'
  }
  const sug = getSuggestionForBullet(bulletId)
  if (sug && isAccepted(sug)) {
    return 'bg-vh-green'
  }
  return 'bg-vh-red'
}

const selectSuggestionByBullet = (bulletId) => {
  const idx = getSuggestionIndex(bulletId)
  if (idx >= 0) {
    activeSuggestionIndex.value = idx
    allReviewed.value = false
  }
}

const currentSuggestion = computed(() => {
  return suggestions.value[activeSuggestionIndex.value]
})

const potentialScore = computed(() => {
  if (!currentSuggestion.value) return score.value.total
  if (isAccepted(currentSuggestion.value)) {
    return score.value.total
  }
  return Math.min(100, score.value.total + (currentSuggestion.value.impact || 6))
})

const prevSuggestion = () => {
  if (activeSuggestionIndex.value > 0) {
    activeSuggestionIndex.value--
  }
}

const nextSuggestion = () => {
  if (activeSuggestionIndex.value < suggestions.value.length - 1) {
    activeSuggestionIndex.value++
  } else {
    allReviewed.value = true
  }
}

const acceptCurrentSuggestion = () => {
  if (currentSuggestion.value) {
    acceptSuggestion(currentSuggestion.value.id)
  }
  if (activeSuggestionIndex.value < suggestions.value.length - 1) {
    activeSuggestionIndex.value++
  } else {
    allReviewed.value = true
    setHasUploaded(true)
  }
}

const editCurrentSuggestion = () => {
  if (!currentSuggestion.value) return
  const custom = prompt('Edit suggested text:', currentSuggestion.value.suggested)
  if (custom) {
    editSuggestion(currentSuggestion.value.id, custom)
    if (activeSuggestionIndex.value < suggestions.value.length - 1) {
      activeSuggestionIndex.value++
    } else {
      allReviewed.value = true
      setHasUploaded(true)
    }
  }
}

const skipCurrentSuggestion = () => {
  if (currentSuggestion.value) {
    skipSuggestion(currentSuggestion.value.id)
  }
  if (activeSuggestionIndex.value < suggestions.value.length - 1) {
    activeSuggestionIndex.value++
  } else {
    allReviewed.value = true
  }
}

const undoLastAction = () => {
  undo()
}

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
