<template>
  <header class="w-full bg-white border-b border-vh-gray-border px-4 sm:px-8 py-3 flex items-center justify-between sticky top-0 z-30 font-mono">
    <div class="flex items-center gap-3">
      <NuxtLink
        v-if="!isHomePage"
        to="/"
        class="text-xs font-bold text-black border border-black hover:bg-neutral-100 px-2.5 py-1 transition-colors inline-flex items-center gap-1"
        title="Return to Dashboard"
      >
        <span>&larr;</span>
        <span class="hidden sm:inline">Dashboard</span>
      </NuxtLink>

      <NuxtLink to="/" class="text-base font-bold tracking-wider text-black">
        VETHIRE
      </NuxtLink>
    </div>

    <div class="flex items-center gap-2.5">
      <NuxtLink
        to="/faq"
        class="w-7 h-7 flex items-center justify-center border border-black text-xs font-bold hover:bg-neutral-100 transition-colors"
        title="Help, FAQ & Scoring Guide"
      >
        ?
      </NuxtLink>

      <NuxtLink
        to="/account"
        class="border border-vh-gray-border hover:border-black px-3 py-1 text-xs text-black transition-colors flex items-center gap-1.5"
        title="Account details"
      >
        <svg class="w-3.5 h-3.5 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
        <span class="hidden sm:inline">{{ firstName }}</span>
      </NuxtLink>

      <NuxtLink
        v-if="showLogout"
        to="/auth/login"
        @click="handleLogout"
        class="border border-vh-gray-border hover:border-black px-3 py-1 text-xs text-black transition-colors"
      >
        Log out
      </NuxtLink>
    </div>
  </header>
</template>

<script setup>
import { useUser } from '~/composables/useUser'

defineProps({
  showLogout: {
    type: Boolean,
    default: true
  }
})

const route = useRoute()
const isHomePage = computed(() => route.path === '/')

const { firstName, logout } = useUser()

const handleLogout = () => {
  logout()
  navigateTo('/auth/login')
}
</script>
