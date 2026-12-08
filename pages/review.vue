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
        
        <div class="flex-1 w-full bg-white border border-black p-6 space-y-4 shadow-none">
          <div class="text-center pb-2 border-b border-neutral-200">
            <h1 class="text-base font-bold text-black tracking-tight">
              MSGT (E-7) {{ name.toUpperCase() }}, USAF
            </h1>
            <p class="text-[11px] text-neutral-600 mt-0.5">
              San Antonio, TX | (210) 555-0133 | {{ email }}
            </p>
            <p class="text-[11px] text-neutral-600">
              TS/SCI w/ CI Poly | 18 YOS | Retirement eff. 1 Mar 27
            </p>
          </div>

          <div>
            <h2 class="text-xs font-bold text-black uppercase mb-1">
              PROFESSIONAL PROFILE
            </h2>
            <div
              class="p-2.5 text-xs leading-relaxed flex items-start justify-between gap-2 transition-colors"
              :class="activeSuggestionIndex === 0
                ? 'border-2 border-vh-yellow-border bg-white'
                : isAccepted(suggestions[0]) ? 'bg-vh-green-light' : 'bg-neutral-50'"
            >
              <span>{{ isAccepted(suggestions[0]) ? suggestions[0]?.suggested : suggestions[0]?.original }}</span>
              <span class="w-4 h-4 rounded-none bg-vh-green text-white text-[10px] font-bold flex items-center justify-center shrink-0">1</span>
            </div>
          </div>

          <div>
            <h2 class="text-xs font-bold text-black uppercase mb-1">
              CORE COMPETENCIES
            </h2>
            <p class="text-[10px] text-neutral-700 leading-relaxed">
              RMF / eMASS / ATO Pkgs &bull; ACAS / HBSS-ESS / JRSS &bull; DISA TSR / TSO Lifecycle &bull; DCO-IDM / Hunt / CLEAR &bull; CCRI / CSSP / KT-C &bull; NIPR / SIPR / JWICS &bull; TBMCS / GCCS-AF / AMHS &bull; DoD 8140 IAT III / IAM II &bull; COMSEC / KG-175 / TACLANE
            </p>
          </div>

          <div class="space-y-2">
            <h2 class="text-xs font-bold text-black uppercase">
              EXPERIENCE
            </h2>

            <div
              class="p-2 text-xs font-medium flex items-center justify-between"
              :class="activeSuggestionIndex === 1
                ? 'border-2 border-vh-yellow-border bg-white'
                : isAccepted(suggestions[1]) ? 'bg-vh-green-light' : 'bg-neutral-50'"
            >
              <span>{{ isAccepted(suggestions[1]) ? suggestions[1]?.suggested : suggestions[1]?.original }}</span>
              <span class="w-4 h-4 bg-vh-green text-white text-[10px] font-bold flex items-center justify-center shrink-0">2</span>
            </div>

            <div class="text-[10px] text-neutral-500">
              JBSA-Lackland, TX | 2021 – Present
            </div>

            <div class="space-y-2 text-xs">
              <div
                class="p-2.5 transition-colors flex items-start justify-between gap-2"
                :class="activeSuggestionIndex === 2
                  ? 'border-2 border-vh-yellow-border bg-white'
                  : isAccepted(suggestions[2]) ? 'bg-vh-green-light' : 'bg-vh-red-light'"
              >
                <span>&bull; {{ isAccepted(suggestions[2]) ? suggestions[2]?.suggested : suggestions[2]?.original }}</span>
                <span
                  class="w-4 h-4 text-white text-[10px] font-bold flex items-center justify-center shrink-0"
                  :class="activeSuggestionIndex === 2 ? 'bg-vh-yellow-border' : (isAccepted(suggestions[2]) ? 'bg-vh-green' : 'bg-vh-red')"
                >3</span>
              </div>

              <div class="p-1 text-neutral-800">
                &bull; Oversaw TCNO/MTO/CTO compliance; closed 2,300+ IAVAs/IAVBs within suspense.
              </div>

              <div
                class="p-2.5 transition-colors flex items-start justify-between gap-2"
                :class="activeSuggestionIndex === 3
                  ? 'border-2 border-vh-yellow-border bg-white'
                  : isAccepted(suggestions[3]) ? 'bg-vh-green-light' : 'bg-vh-red-light'"
              >
                <span>&bull; {{ isAccepted(suggestions[3]) ? suggestions[3]?.suggested : suggestions[3]?.original }}</span>
                <span
                  class="w-4 h-4 text-white text-[10px] font-bold flex items-center justify-center shrink-0"
                  :class="activeSuggestionIndex === 3 ? 'bg-vh-yellow-border' : (isAccepted(suggestions[3]) ? 'bg-vh-green' : 'bg-vh-red')"
                >4</span>
              </div>

              <div class="p-1 text-neutral-800">
                &bull; Drove ACC/AFCYBER NOSC transition to SDN-based architecture; recognized by 16 AF/CC.
              </div>

              <div
                class="p-2.5 transition-colors flex items-start justify-between gap-2"
                :class="activeSuggestionIndex === 4
                  ? 'border-2 border-vh-yellow-border bg-white'
                  : isAccepted(suggestions[4]) ? 'bg-vh-green-light' : 'bg-vh-red-light'"
              >
                <span>&bull; {{ isAccepted(suggestions[4]) ? suggestions[4]?.suggested : suggestions[4]?.original }}</span>
                <span
                  class="w-4 h-4 text-white text-[10px] font-bold flex items-center justify-center shrink-0"
                  :class="activeSuggestionIndex === 4 ? 'bg-vh-yellow-border' : (isAccepted(suggestions[4]) ? 'bg-vh-green' : 'bg-vh-red')"
                >5</span>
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
          <div v-if="!allReviewed" class="space-y-5">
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
                :key="idx"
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
              All 5 suggestions reviewed!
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
                Export corrected resume
              </button>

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

useHead({
  title: 'VetHire - Review & Feedback'
})

const { name, firstName, lastName, email } = useUser()
const resumeStore = useResume()
const { suggestions, score, canUndo, acceptSuggestion, editSuggestion, skipSuggestion, undo, setHasUploaded } = resumeStore

const showDownloadToast = ref(false)
const allReviewed = ref(false)
const activeSuggestionIndex = ref(2)

const downloadFileName = computed(() => {
  return `${lastName.value}_${firstName.value}_Resume_Civilian.pdf`
})

const isAccepted = (sug) => {
  return sug?.status === 'accepted' || sug?.status === 'edited'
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
  const element = document.createElement('a')
  const content = `MSGT (E-7) ${name.value.toUpperCase()}, USAF\nCivilianized Resume via VetHire\nScore: ${score.value.total}/100\nGrade: ${score.value.grade}`
  const file = new Blob([content], { type: 'text/plain' })
  element.href = URL.createObjectURL(file)
  element.download = downloadFileName.value
  document.body.appendChild(element)
  element.click()
  document.body.removeChild(element)
}
</script>
