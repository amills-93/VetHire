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

    <div class="w-full bg-vh-green-tint border-b border-vh-green-subtle px-4 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
      <div class="flex items-center gap-2">
        <span class="w-2.5 h-2.5 rounded-full bg-vh-green inline-block animate-pulse"></span>
        <span class="font-bold text-black">Tailoring for:</span>
        <span class="bg-white border border-vh-green px-2 py-0.5 font-bold text-vh-green">
          {{ targetRole }}
        </span>
      </div>

      <div class="flex items-center gap-3 text-[11px] text-neutral-600">
        <span>{{ reviewedCount }} of {{ suggestions.length }} reviewed</span>
        <button
          v-if="hasPendingSuggestions"
          @click="acceptAllRemainingAction"
          class="bg-vh-green hover:bg-vh-green-hover text-white px-2.5 py-1 text-[11px] font-bold cursor-pointer transition-colors"
        >
          Accept all remaining
        </button>
      </div>
    </div>

    <main class="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8 flex flex-col justify-between space-y-6">
      <div class="flex flex-col lg:flex-row items-start gap-6">
        
        <div class="flex-1 w-full bg-white border border-black p-6 space-y-5 shadow-none">
          <div class="text-center pb-3 border-b border-neutral-200">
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
                    class="w-5 h-5 text-white text-[10px] font-bold flex items-center justify-center shrink-0 cursor-pointer transition-transform hover:scale-110"
                    :class="getBadgeClass(bullet.id)"
                    @click="selectSuggestionByBullet(bullet.id)"
                    :title="`Jump to feedback #${getSuggestionIndex(bullet.id) + 1}`"
                  >
                    {{ getSuggestionIndex(bullet.id) + 1 }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div class="pt-4 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-3 text-[11px] text-neutral-600">
            <div class="flex items-center gap-4">
              <div class="flex items-center gap-1.5">
                <span class="w-3 h-3 bg-vh-green inline-block"></span>
                <span>Civilianized</span>
              </div>
              <div class="flex items-center gap-1.5">
                <span class="w-3 h-3 bg-vh-yellow-border inline-block"></span>
                <span>Active item</span>
              </div>
              <div class="flex items-center gap-1.5">
                <span class="w-3 h-3 bg-vh-red inline-block"></span>
                <span>Military jargon</span>
              </div>
            </div>

            <NuxtLink to="/resume" class="text-vh-blue hover:underline font-bold">
              View formatted resume &rarr;
            </NuxtLink>
          </div>
        </div>

        <div class="flex-1 w-full bg-white border border-black p-6 space-y-6">
          <div v-if="!allReviewed && suggestions.length > 0" class="space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-200 pb-3">
              <div>
                <h2 class="text-base font-bold text-black">
                  Feedback item {{ activeSuggestionIndex + 1 }} of {{ suggestions.length }}
                </h2>
                <div class="text-[11px] text-neutral-500 mt-0.5">
                  Category: <span class="font-bold text-black">{{ currentSuggestion?.category }}</span>
                </div>
              </div>

              <div class="flex items-center gap-1.5">
                <button
                  @click="prevSuggestion"
                  :disabled="activeSuggestionIndex === 0"
                  class="px-3 py-1 bg-white border border-black text-xs font-bold transition-colors cursor-pointer"
                  :class="activeSuggestionIndex === 0 ? 'opacity-40 cursor-not-allowed' : 'hover:bg-neutral-100'"
                >
                  &larr; Prev
                </button>
                <button
                  @click="nextSuggestion"
                  :disabled="activeSuggestionIndex >= suggestions.length - 1"
                  class="px-3 py-1 bg-white border border-black text-xs font-bold transition-colors cursor-pointer"
                  :class="activeSuggestionIndex >= suggestions.length - 1 ? 'opacity-40 cursor-not-allowed' : 'hover:bg-neutral-100'"
                >
                  Next &rarr;
                </button>
              </div>
            </div>

            <div class="space-y-1.5">
              <div class="text-[10px] text-neutral-500 uppercase tracking-wider">Jump to feedback item:</div>
              <div class="flex flex-wrap items-center gap-1.5">
                <button
                  v-for="(sug, idx) in suggestions"
                  :key="sug.id || idx"
                  @click="selectSuggestionIndex(idx)"
                  class="w-7 h-7 text-xs font-bold flex items-center justify-center border transition-all cursor-pointer"
                  :class="getNavigationBadgeClass(sug, idx)"
                >
                  {{ idx + 1 }}
                </button>
              </div>
            </div>

            <div class="space-y-3">
              <div class="border border-vh-red-border bg-vh-red-tint p-3 space-y-1">
                <div class="flex items-center justify-between text-[10px] font-bold text-vh-red uppercase tracking-wider">
                  <span>[-] Before / Military Phrasing</span>
                </div>
                <div class="text-xs text-neutral-900 leading-relaxed font-mono">
                  {{ currentSuggestion?.original }}
                </div>
              </div>

              <div class="border border-vh-green-border bg-vh-green-light p-3 space-y-1">
                <div class="flex items-center justify-between text-[10px] font-bold text-vh-green uppercase tracking-wider">
                  <span>[+] After / Civilian Translation</span>
                </div>
                
                <div v-if="!isEditingInline" class="text-xs text-neutral-900 leading-relaxed font-mono">
                  {{ currentSuggestion?.suggested }}
                </div>

                <div v-else class="space-y-2 pt-1">
                  <textarea
                    v-model="inlineEditText"
                    rows="4"
                    class="w-full bg-white border-2 border-black p-2.5 text-xs font-mono outline-none focus:ring-1 focus:ring-black"
                  ></textarea>
                  <div class="flex items-center gap-2">
                    <button
                      @click="saveInlineEdit"
                      class="bg-vh-green hover:bg-vh-green-hover text-white px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer"
                    >
                      Save edits
                    </button>
                    <button
                      @click="cancelInlineEdit"
                      class="bg-white border border-black hover:bg-neutral-100 text-black px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      @click="skipCurrentSuggestion"
                      class="bg-white border border-neutral-400 hover:border-black text-neutral-700 px-3 py-1.5 text-xs transition-colors cursor-pointer"
                    >
                      Skip
                    </button>
                  </div>
                  <p v-if="inlineEditText.includes('[your')" class="text-[11px] text-vh-red">
                    Replace the [bracketed text] with your own result to save, or skip to keep the original.
                  </p>
                </div>
              </div>
            </div>

            <p class="text-[11px] text-neutral-600 leading-relaxed bg-neutral-50 p-2.5 border border-neutral-200">
              <span class="font-bold text-black">Why this matters:</span> {{ currentSuggestion?.why }}
            </p>

            <div v-if="!isEditingInline" class="space-y-2">
              <div class="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <button
                  @click="acceptCurrentSuggestion"
                  class="vh-btn-green px-5 py-2 text-xs font-bold"
                >
                  {{ currentSuggestion?.suggested.includes('[your') ? 'Fill in & accept' : 'Accept' }}
                </button>
                <button
                  @click="startInlineEdit"
                  class="vh-btn-white px-5 py-2 text-xs font-bold"
                >
                  Edit
                </button>
                <button
                  @click="skipCurrentSuggestion"
                  class="bg-white border border-neutral-400 hover:border-black text-neutral-700 hover:text-black px-5 py-2 text-xs transition-colors cursor-pointer"
                >
                  Skip
                </button>
                <button
                  v-if="isCurrentReviewed"
                  @click="revertCurrentSuggestion"
                  class="bg-neutral-100 border border-neutral-400 hover:border-black text-neutral-800 px-4 py-2 text-xs transition-colors cursor-pointer"
                  title="Revert this item to original military phrasing"
                >
                  Revert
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

              <div class="text-center text-[11px] text-neutral-500 pt-1 leading-normal">
                Accept to adopt civilian phrasing &bull; Edit to customize in your own words &bull; Skip to keep original
              </div>
              <div class="text-center text-[10px] text-neutral-400">
                Shortcuts: [A] Accept &bull; [E] Edit &bull; [S] Skip &bull; [&larr;/&rarr;] Navigate &bull; [U] Undo
              </div>
            </div>

            <div class="pt-2 border-t border-neutral-200 space-y-2">
              <div class="flex items-center justify-between text-xs font-bold">
                <span class="text-vh-blue-dark">Score: {{ score.total }} &rarr; {{ potentialScore }} if accepted</span>
                <button
                  @click="showBreakdown = !showBreakdown"
                  class="text-vh-blue hover:underline text-[11px] font-normal cursor-pointer"
                >
                  {{ showBreakdown ? 'Hide Breakdown ▲' : 'Score Breakdown ▼' }}
                </button>
              </div>

              <div v-if="showBreakdown" class="bg-neutral-50 border border-neutral-300 p-3 space-y-2 text-xs">
                <div class="font-bold text-black border-b border-neutral-200 pb-1">
                  Readiness Score Breakdown ({{ score.total }} / 100)
                </div>
                <div
                  v-for="item in score.breakdown"
                  :key="item.id"
                  class="flex items-center justify-between text-[11px]"
                >
                  <div>
                    <span class="font-bold text-black">{{ item.label }}:</span>
                    <span class="text-neutral-600 ml-1">{{ item.description }}</span>
                  </div>
                  <span class="font-mono font-bold text-black">{{ item.score }} / {{ item.maxScore }} pts</span>
                </div>
              </div>
            </div>
          </div>

          <div v-else class="py-4 space-y-6 text-center">
            <h2 class="text-base font-bold text-black">
              All suggestions reviewed!
            </h2>

            <div class="text-xs font-bold text-black">
              Overall resume score &bull; {{ fileName }}
            </div>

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
import { exportResumeToPdf } from '~/utils/exportResume'
import { calculateResumeScore } from '~/utils/score'

useHead({
  title: 'VetHire - Review & Feedback'
})

const resumeStore = useResume()
const {
  sections,
  suggestions,
  score,
  targetRole,
  canUndo,
  candidateName,
  contactInfo,
  clearance,
  fileName,
  addedKeywords,
  acceptSuggestion,
  editSuggestion,
  skipSuggestion,
  revertSuggestion,
  acceptAllRemaining,
  undo,
  setHasUploaded
} = resumeStore

const showDownloadToast = ref(false)
const showBreakdown = ref(false)
const allReviewed = ref(false)
const activeSuggestionIndex = ref(0)
const isEditingInline = ref(false)
const inlineEditText = ref('')

onMounted(() => {
  const firstPending = suggestions.value.findIndex(s => s.status === 'pending')
  if (firstPending >= 0) {
    activeSuggestionIndex.value = firstPending
  }
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})

const handleKeydown = (e) => {
  const activeEl = document.activeElement
  if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA')) {
    return
  }

  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    e.preventDefault()
    prevSuggestion()
  } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    e.preventDefault()
    nextSuggestion()
  } else if (e.key === 'a' || e.key === 'A') {
    e.preventDefault()
    acceptCurrentSuggestion()
  } else if (e.key === 's' || e.key === 'S') {
    e.preventDefault()
    skipCurrentSuggestion()
  } else if (e.key === 'e' || e.key === 'E') {
    e.preventDefault()
    startInlineEdit()
  } else if (e.key === 'u' || e.key === 'U' || ((e.ctrlKey || e.metaKey) && e.key === 'z')) {
    e.preventDefault()
    if (canUndo.value) {
      undoLastAction()
    }
  }
}

const reviewedCount = computed(() => {
  return suggestions.value.filter(s => s.status !== 'pending').length
})

const hasPendingSuggestions = computed(() => {
  return suggestions.value.some(s => s.status === 'pending')
})

const displayCandidateName = computed(() => {
  return candidateName.value || 'Your Name'
})

const displayContactLine = computed(() => {
  return contactInfo.value || ''
})

const displayClearanceLine = computed(() => {
  return clearance.value || ''
})

const downloadFileName = computed(() => {
  const baseName = (candidateName.value || 'Resume').replace(/[^a-zA-Z0-9]+/g, '_')
  return `${baseName}_Resume_Civilian.pdf`
})

const isAccepted = (sug) => {
  return sug?.status === 'accepted' || sug?.status === 'edited'
}

const currentSuggestion = computed(() => {
  return suggestions.value[activeSuggestionIndex.value]
})

const isCurrentReviewed = computed(() => {
  return currentSuggestion.value?.status && currentSuggestion.value.status !== 'pending'
})

const potentialScore = computed(() => {
  if (!currentSuggestion.value) return score.value.total
  if (isAccepted(currentSuggestion.value)) {
    return score.value.total
  }
  // Score the resume as it would be with this suggestion applied
  const sug = currentSuggestion.value
  const previewSections = sections.value.map(sec => ({
    ...sec,
    bullets: sec.bullets.map(b => (b.id === sug.bulletId ? { ...b, current: sug.suggested } : b))
  }))
  return calculateResumeScore({
    targetRole: targetRole.value,
    sections: previewSections,
    addedKeywords: addedKeywords.value
  }).total
})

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
    return 'bg-vh-yellow-border ring-2 ring-black'
  }
  const sug = getSuggestionForBullet(bulletId)
  if (sug && isAccepted(sug)) {
    return 'bg-vh-green'
  }
  if (sug && sug.status === 'skipped') {
    return 'bg-neutral-400'
  }
  return 'bg-vh-red'
}

const getNavigationBadgeClass = (sug, idx) => {
  const isActive = idx === activeSuggestionIndex.value
  const activeClass = isActive ? 'ring-2 ring-black font-extrabold scale-110 ' : ''
  if (sug.status === 'accepted' || sug.status === 'edited') {
    return `${activeClass}bg-vh-green text-white border-vh-green`
  }
  if (sug.status === 'skipped') {
    return `${activeClass}bg-neutral-300 text-neutral-700 border-neutral-400`
  }
  return `${activeClass}bg-white text-black border-vh-yellow-border font-bold`
}

const selectSuggestionIndex = (idx) => {
  activeSuggestionIndex.value = idx
  allReviewed.value = false
  isEditingInline.value = false
}

const selectSuggestionByBullet = (bulletId) => {
  const idx = getSuggestionIndex(bulletId)
  if (idx >= 0) {
    selectSuggestionIndex(idx)
  }
}

const prevSuggestion = () => {
  if (activeSuggestionIndex.value > 0) {
    activeSuggestionIndex.value--
    isEditingInline.value = false
  }
}

const nextSuggestion = () => {
  if (activeSuggestionIndex.value < suggestions.value.length - 1) {
    activeSuggestionIndex.value++
    isEditingInline.value = false
  } else {
    allReviewed.value = true
  }
}

const acceptCurrentSuggestion = () => {
  // A [fill-in] placeholder must be replaced with the user's own result first
  if (currentSuggestion.value?.suggested.includes('[your')) return startInlineEdit()
  if (currentSuggestion.value) {
    acceptSuggestion(currentSuggestion.value.id)
  }
  isEditingInline.value = false
  if (activeSuggestionIndex.value < suggestions.value.length - 1) {
    activeSuggestionIndex.value++
  } else {
    allReviewed.value = true
    setHasUploaded(true)
  }
}

const startInlineEdit = () => {
  if (!currentSuggestion.value) return
  inlineEditText.value = currentSuggestion.value.suggested
  isEditingInline.value = true
}

const saveInlineEdit = () => {
  if (currentSuggestion.value && inlineEditText.value.trim() && !inlineEditText.value.includes('[your')) {
    editSuggestion(currentSuggestion.value.id, inlineEditText.value.trim())
    isEditingInline.value = false
    if (activeSuggestionIndex.value < suggestions.value.length - 1) {
      activeSuggestionIndex.value++
    } else {
      allReviewed.value = true
      setHasUploaded(true)
    }
  }
}

const cancelInlineEdit = () => {
  isEditingInline.value = false
}

const skipCurrentSuggestion = () => {
  if (currentSuggestion.value) {
    skipSuggestion(currentSuggestion.value.id)
  }
  isEditingInline.value = false
  if (activeSuggestionIndex.value < suggestions.value.length - 1) {
    activeSuggestionIndex.value++
  } else {
    allReviewed.value = true
  }
}

const revertCurrentSuggestion = () => {
  if (currentSuggestion.value) {
    revertSuggestion(currentSuggestion.value.id)
  }
  isEditingInline.value = false
}

const acceptAllRemainingAction = () => {
  acceptAllRemaining()
  allReviewed.value = true
  setHasUploaded(true)
}

const undoLastAction = () => {
  undo()
  isEditingInline.value = false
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
