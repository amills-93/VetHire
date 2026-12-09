<template>
  <div class="min-h-screen bg-canvas flex flex-col font-mono text-black">
    <AppHeader />

    <main class="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8 space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black pb-4">
        <div>
          <h1 class="text-xl font-bold tracking-tight">
            Recommended Civilian Jobs
          </h1>
          <p class="text-xs text-neutral-600 mt-0.5">
            Ranked by match percentage against your active resume &bull; Target: <span class="font-bold text-black">{{ targetRole }}</span>
          </p>
        </div>

        <div class="flex items-center gap-2">
          <NuxtLink
            to="/compare"
            class="vh-btn-green py-2 px-4 text-xs font-bold"
          >
            Compare Single Job &rarr;
          </NuxtLink>
        </div>
      </div>

      <div class="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        <div class="flex flex-wrap gap-1.5 text-xs">
          <button
            v-for="role in roleFilters"
            :key="role"
            @click="selectedRoleFilter = role"
            class="px-3 py-1.5 border transition-colors cursor-pointer"
            :class="selectedRoleFilter === role ? 'bg-black text-white border-black font-bold' : 'bg-white text-black border-vh-gray-border hover:border-black'"
          >
            {{ role }}
          </button>
        </div>

        <div class="relative w-full md:w-64">
          <input
            type="text"
            v-model="searchQuery"
            placeholder="Search title, company..."
            class="w-full bg-white border border-black px-3 py-1.5 text-xs font-mono outline-none focus:ring-1 focus:ring-black"
          />
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
        <div
          v-for="item in filteredJobs"
          :key="item.job.id"
          class="bg-white border-2 border-black p-6 flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow"
        >
          <div class="space-y-3">
            <div class="flex items-start justify-between gap-2">
              <span
                class="px-2.5 py-1 text-xs font-bold border"
                :class="item.matchPercentage >= 75 ? 'bg-vh-green-light text-vh-green border-vh-green' : (item.matchPercentage >= 55 ? 'bg-vh-yellow-light text-black border-vh-yellow-border' : 'bg-neutral-100 text-neutral-700 border-neutral-300')"
              >
                {{ item.matchPercentage }}% Match
              </span>
              <button
                @click="toggleSave(item.job, item.matchPercentage)"
                class="text-xs px-2 py-0.5 border transition-colors cursor-pointer"
                :class="item.isSaved ? 'bg-vh-green text-white border-vh-green' : 'bg-white text-neutral-600 border-neutral-300 hover:border-black'"
              >
                {{ item.isSaved ? 'Saved &check;' : 'Save' }}
              </button>
            </div>

            <div>
              <h2 class="text-sm font-bold text-black leading-snug">
                {{ item.job.title }}
              </h2>
              <p class="text-xs text-neutral-600 mt-0.5">
                {{ item.job.company }} &bull; {{ item.job.location }}
              </p>
              <p class="text-[11px] text-neutral-500 mt-0.5">
                {{ item.job.salary }} &bull; {{ item.job.type }} &bull; {{ item.job.posted }}
              </p>
            </div>

            <p class="text-xs text-neutral-700 leading-relaxed line-clamp-2">
              {{ item.job.description }}
            </p>

            <div class="space-y-1 pt-1">
              <div class="text-[10px] text-neutral-500 uppercase tracking-wider">Keywords Matched:</div>
              <div class="flex flex-wrap gap-1">
                <span
                  v-for="kw in item.haveKeywords.slice(0, 3)"
                  :key="kw"
                  class="bg-vh-green-light text-vh-green text-[10px] px-1.5 py-0.5 font-medium"
                >
                  &check; {{ kw }}
                </span>
                <span
                  v-for="kw in item.missingKeywords.slice(0, 2)"
                  :key="kw"
                  class="bg-vh-red-tint text-vh-red text-[10px] px-1.5 py-0.5 font-medium"
                >
                  &cross; {{ kw }}
                </span>
              </div>
            </div>
          </div>

          <div class="pt-3 border-t border-neutral-200 flex items-center justify-between gap-2">
            <NuxtLink
              :to="`/compare?id=${item.job.id}`"
              class="flex-1 bg-vh-green hover:bg-vh-green-hover text-white py-2 px-3 text-xs font-bold text-center transition-colors"
            >
              Compare & Match &rarr;
            </NuxtLink>
            <a
              :href="item.job.url"
              target="_blank"
              rel="noopener noreferrer"
              class="border border-black hover:bg-neutral-100 p-2 text-black transition-colors"
              title="Open job listing on LinkedIn"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      <div class="pt-6">
        <NuxtLink
          to="/"
          class="vh-btn-white inline-flex items-center gap-1.5 text-xs"
        >
          &larr; Go back to Dashboard
        </NuxtLink>
      </div>
    </main>
  </div>
</template>

<script setup>
import { useJobs } from '~/composables/useJobs'
import { useResume } from '~/composables/useResume'

useHead({
  title: 'VetHire - Recommended Jobs'
})

const { rankedJobs, toggleSaveJob } = useJobs()
const resumeStore = useResume()
const targetRole = computed(() => resumeStore.targetRole.value || 'IT / Cybersecurity Management')

const roleFilters = [
  'All',
  'IT / Cybersecurity Management',
  'Project Management',
  'Network Engineering',
  'Teaching & Training'
]

const selectedRoleFilter = ref('All')
const searchQuery = ref('')

const filteredJobs = computed(() => {
  return rankedJobs.value.filter(item => {
    const matchesRole = selectedRoleFilter.value === 'All' || item.job.targetRole === selectedRoleFilter.value
    const q = searchQuery.value.toLowerCase().trim()
    const matchesSearch = !q ||
      item.job.title.toLowerCase().includes(q) ||
      item.job.company.toLowerCase().includes(q) ||
      item.job.location.toLowerCase().includes(q) ||
      item.job.description.toLowerCase().includes(q)
    return matchesRole && matchesSearch
  })
})

const toggleSave = (job, matchPercentage) => {
  toggleSaveJob(job, matchPercentage)
}
</script>
