<template>
  <header class="w-full bg-white border-b border-vh-gray-border px-8 py-3.5 flex items-center justify-between sticky top-0 z-30">
    <NuxtLink to="/" class="text-base font-bold tracking-wider text-black font-mono">
      VETHIRE
    </NuxtLink>

    <NuxtLink
      v-if="showLogout"
      to="/auth/login"
      @click="handleLogout"
      class="border border-vh-gray-border hover:border-black px-4 py-1 text-xs text-black font-mono transition-colors"
    >
      Log out
    </NuxtLink>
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

const { logout } = useUser()

const handleLogout = () => {
  logout()
}
</script>
