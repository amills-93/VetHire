<template>
  <div class="min-h-screen bg-canvas flex flex-col font-mono text-black">
    <AppHeader />

    <main class="flex-1 max-w-5xl w-full mx-auto p-8 sm:p-12">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        
        <div class="space-y-4">
          <h1 class="text-xl font-bold tracking-tight text-center sm:text-left mb-6">
            Welcome, {{ firstName }}
          </h1>

          <NuxtLink
            to="/upload"
            class="block w-full bg-white border-2 border-vh-green-border hover:bg-vh-green-tint p-6 transition-colors group cursor-pointer"
          >
            <div class="flex items-center gap-5">
              <div class="text-vh-green-border shrink-0">
                <svg class="w-9 h-9" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v12m0-12l-4 4m4-4l4 4" />
                </svg>
              </div>
              <div class="text-vh-green-border text-sm font-semibold leading-snug">
                Upload your Resume<br />to get feedback!
              </div>
            </div>
          </NuxtLink>

          <NuxtLink
            :to="hasUploaded ? '/review' : '#'"
            class="block w-full p-6 transition-colors"
            :class="hasUploaded
              ? 'bg-white border-2 border-vh-green-border hover:bg-vh-green-tint text-vh-green-border'
              : 'bg-vh-red-tint border border-vh-red-border text-vh-red cursor-not-allowed'"
            @click="handleReviewClick"
          >
            <div class="flex items-center justify-between">
              <span class="text-sm font-medium">Review Feedback</span>
              <div
                v-if="!hasUploaded"
                class="border border-black px-2 py-1 text-[10px] text-black bg-white flex flex-col items-center leading-none"
              >
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <span class="mt-0.5">Locked</span>
              </div>
              <span v-else class="text-xs text-vh-green-border font-bold">Available &rarr;</span>
            </div>
          </NuxtLink>

          <NuxtLink
            v-if="hasUploaded"
            to="/resume"
            class="block w-full bg-white border border-black hover:bg-neutral-50 p-4 transition-colors text-black"
          >
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <svg class="w-5 h-5 text-vh-green" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span class="text-sm font-bold">View My Resume</span>
              </div>
              <span class="text-xs text-vh-green font-bold">&rarr;</span>
            </div>
          </NuxtLink>

          <NuxtLink
            :to="hasUploaded ? '/jobs' : '#'"
            class="block w-full p-6 transition-colors"
            :class="hasUploaded
              ? 'bg-white border-2 border-vh-green-border hover:bg-vh-green-tint text-vh-green-border'
              : 'bg-vh-green-tint border border-vh-green-subtle text-vh-green-muted cursor-not-allowed'"
            @click="handleCompareClick"
          >
            <div class="flex items-center justify-between">
              <span class="text-sm font-medium">Browse Recommended Jobs</span>
              <div
                v-if="!hasUploaded"
                class="border border-black px-2 py-1 text-[10px] text-black bg-white flex flex-col items-center leading-none"
              >
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <span class="mt-0.5">Locked</span>
              </div>
              <span v-else class="text-xs text-vh-green-border font-bold">Explore &rarr;</span>
            </div>
          </NuxtLink>

          <div class="pt-4 flex items-center justify-between text-xs text-neutral-500">
            <span>Prototype state:</span>
            <button
              @click="toggleUploadState"
              class="underline hover:text-black cursor-pointer"
            >
              {{ hasUploaded ? 'Switch to: No Resume Uploaded' : 'Switch to: Resume Uploaded' }}
            </button>
          </div>
        </div>

        <div class="space-y-6">
          <div class="bg-white border border-vh-gray-border p-6 space-y-4">
            <h2 class="text-sm font-bold text-center text-black">
              Resume Score
            </h2>

            <ScoreGauge :score="hasUploaded ? score.total : 50" :show-score-label="hasUploaded" />

            <div class="pt-4 text-center">
              <p v-if="!hasUploaded" class="text-sm text-vh-blue-dark leading-relaxed">
                Upload your resume to find<br />out how it scores.
              </p>
              <div v-else class="space-y-1">
                <p class="text-sm text-vh-green font-bold">
                  Score: {{ score.total }} / 100
                </p>
                <p class="text-xs text-neutral-600">
                  {{ score.grade }}
                </p>
                <div class="pt-2">
                  <NuxtLink to="/resume" class="text-xs text-vh-blue hover:underline">
                    View full document &rarr;
                  </NuxtLink>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-white border border-vh-gray-border p-6 space-y-3">
            <div class="flex items-center justify-between border-b border-neutral-200 pb-2">
              <h2 class="text-sm font-bold text-black">
                Recommended Jobs
              </h2>
              <NuxtLink v-if="hasUploaded" to="/jobs" class="text-[11px] text-vh-blue hover:underline font-bold">
                View all &rarr;
              </NuxtLink>
            </div>

            <p v-if="!hasUploaded" class="text-xs text-neutral-500 text-center py-2">
              Upload your resume to see ranked job matches.
            </p>
            <div v-else class="space-y-2 text-xs">
              <div
                v-for="item in topRecommended"
                :key="item.job.id"
                class="border border-neutral-200 p-2.5 flex items-center justify-between hover:border-black transition-colors"
              >
                <div>
                  <div class="font-bold text-black">{{ item.job.title }}</div>
                  <div class="text-neutral-500 text-[11px]">{{ item.job.company }} &bull; {{ item.job.location }}</div>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-vh-green font-bold text-xs">{{ item.matchPercentage }}%</span>
                  <NuxtLink :to="`/compare?id=${item.job.id}`" class="vh-btn-green py-1 px-2.5 text-[10px] font-bold">
                    Match
                  </NuxtLink>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-white border border-vh-gray-border p-6 space-y-2 text-center">
            <h2 class="text-sm font-bold text-black">
              Saved Jobs
            </h2>
            <p v-if="!hasUploaded || savedJobs.length === 0" class="text-xs text-neutral-500">
              Nothing here yet.
            </p>
            <div v-else class="text-left text-xs space-y-2 pt-1">
              <div
                v-for="job in savedJobs"
                :key="job.id || job.title"
                class="border border-vh-gray-border p-2.5 flex items-center justify-between"
              >
                <div>
                  <div class="font-bold">{{ job.title }}</div>
                  <div class="text-neutral-500">{{ job.company }} &bull; {{ job.match ?? 69 }}% Match</div>
                </div>
                <div class="flex items-center gap-2.5">
                  <NuxtLink :to="`/compare?id=${job.id}`" class="text-vh-blue hover:underline font-bold text-xs">View</NuxtLink>
                  <button
                    @click="removeJob(job.id)"
                    class="text-neutral-400 hover:text-vh-red text-base font-bold leading-none px-1 cursor-pointer transition-colors"
                    title="Remove from saved jobs"
                  >
                    &times;
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </main>
  </div>
</template>

<script setup>
import { useResume } from '~/composables/useResume'
import { useUser } from '~/composables/useUser'
import { useJobs } from '~/composables/useJobs'

const { firstName } = useUser()
const { hasUploaded, setHasUploaded, score, savedJobs, removeSavedJob } = useResume()
const { recommendedJobs } = useJobs()

const topRecommended = computed(() => {
  return recommendedJobs.value.slice(0, 3)
})

const removeJob = (id) => {
  removeSavedJob(id)
}

const toggleUploadState = () => {
  setHasUploaded(!hasUploaded.value)
}

const handleReviewClick = (e) => {
  if (!hasUploaded.value) {
    e.preventDefault()
    alert('Please upload your military resume first to unlock review feedback.')
  }
}

const handleCompareClick = (e) => {
  if (!hasUploaded.value) {
    e.preventDefault()
    alert('Please upload and review your resume first to compare against job listings.')
  }
}
</script>
