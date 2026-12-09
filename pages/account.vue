<template>
  <div class="min-h-screen bg-canvas flex flex-col font-mono text-black">
    <AppHeader />

    <main class="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-8 space-y-6">
      <div class="border-b border-black pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-xl font-bold tracking-tight">
            Account Profile
          </h1>
          <p class="text-xs text-neutral-600 mt-0.5">
            Active session authenticated via JWT
          </p>
        </div>

        <button
          @click="handleLogout"
          class="vh-btn-white py-1.5 px-4 text-xs font-bold"
        >
          Sign Out
        </button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        <div class="md:col-span-2 bg-white border-2 border-black p-6 space-y-5">
          <div class="space-y-4">
            <div class="flex items-center gap-3 border-b border-neutral-200 pb-3">
              <div class="w-10 h-10 bg-vh-green-light text-vh-green border border-vh-green flex items-center justify-center font-bold text-sm">
                {{ userInitials }}
              </div>
              <div>
                <div class="font-bold text-sm text-black">{{ name }}</div>
                <div class="text-xs text-neutral-600">{{ email }}</div>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div class="p-3 bg-neutral-50 border border-neutral-200 space-y-1">
                <div class="text-[10px] text-neutral-500 uppercase tracking-wider">Candidate Title</div>
                <div class="font-bold text-black">{{ displayCandidateName }}</div>
              </div>

              <div class="p-3 bg-neutral-50 border border-neutral-200 space-y-1">
                <div class="text-[10px] text-neutral-500 uppercase tracking-wider">Security Clearance</div>
                <div class="font-bold text-black">{{ displayClearance }}</div>
              </div>

              <div class="p-3 bg-neutral-50 border border-neutral-200 space-y-1">
                <div class="text-[10px] text-neutral-500 uppercase tracking-wider">Target Civilian Track</div>
                <div class="font-bold text-black">{{ targetRole }}</div>
              </div>

              <div class="p-3 bg-neutral-50 border border-neutral-200 space-y-1">
                <div class="text-[10px] text-neutral-500 uppercase tracking-wider">Current File</div>
                <div class="font-bold text-black truncate">{{ fileName || 'No resume uploaded' }}</div>
              </div>
            </div>
          </div>

          <div class="pt-3 border-t border-neutral-200 flex flex-wrap gap-2.5">
            <NuxtLink
              to="/resume"
              class="vh-btn-green py-2 px-4 text-xs font-bold"
            >
              View Full Resume &rarr;
            </NuxtLink>
            <NuxtLink
              to="/review"
              class="vh-btn-white py-2 px-4 text-xs font-bold"
            >
              Review Suggestions
            </NuxtLink>
            <NuxtLink
              to="/jobs"
              class="border border-black hover:bg-neutral-100 py-2 px-4 text-xs font-bold transition-colors"
            >
              Matched Jobs ({{ savedJobs.length }} saved)
            </NuxtLink>
          </div>
        </div>

        <div class="space-y-4">
          <div class="bg-white border border-black p-5 text-center space-y-3">
            <h3 class="text-xs font-bold uppercase tracking-wider text-black">
              Resume Readiness
            </h3>
            <ScoreGauge :score="score.total" :show-score-label="true" />
            <div class="text-xs font-bold text-vh-green pt-1">
              Score: {{ score.total }} / 100
            </div>
            <p class="text-[11px] text-neutral-600">
              {{ score.grade }}
            </p>
          </div>

          <div class="bg-white border border-vh-gray-border p-4 space-y-2 text-xs">
            <div class="font-bold border-b border-neutral-200 pb-1">
              Security & Privacy
            </div>
            <p class="text-[11px] text-neutral-600 leading-relaxed">
              100% private. Parsing and translation logic executes locally in your browser. Unclassified OPSEC standards respected.
            </p>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { useUser } from '~/composables/useUser'
import { useResume } from '~/composables/useResume'

useHead({
  title: 'VetHire - Account Profile'
})

const router = useRouter()
const { name, email, logout } = useUser()
const resumeStore = useResume()
const { fileName, targetRole, candidateName, clearance, score, savedJobs } = resumeStore

const userInitials = computed(() => {
  const parts = (name.value || 'Jane Doe').trim().split(/\s+/)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
  }
  return (name.value || 'JD').slice(0, 2).toUpperCase()
})

const displayCandidateName = computed(() => {
  if (candidateName.value && candidateName.value !== 'VETERAN CANDIDATE') {
    return candidateName.value
  }
  return `MSGT (E-7) ${name.value.toUpperCase()}, USAF`
})

const displayClearance = computed(() => {
  return clearance.value || 'Active Top Secret / SCI Eligible'
})

const handleLogout = () => {
  logout()
  router.push('/auth/login')
}
</script>
