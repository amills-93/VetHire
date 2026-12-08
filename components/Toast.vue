<template>
  <div class="fixed top-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none font-mono">
    <div
      v-for="toast in toasts"
      :key="toast.id"
      class="pointer-events-auto border-2 border-black p-3.5 shadow-md flex items-start justify-between gap-3 transition-all"
      :class="getToastClass(toast.type)"
    >
      <div class="flex items-start gap-2.5">
        <span class="font-bold text-sm shrink-0 mt-0.5">
          <span v-if="toast.type === 'success'">&check;</span>
          <span v-else-if="toast.type === 'error'">&cross;</span>
          <span v-else-if="toast.type === 'warning'">!</span>
          <span v-else>&bull;</span>
        </span>
        <div class="text-xs leading-relaxed font-medium">
          {{ toast.message }}
        </div>
      </div>
      <button
        @click="dismiss(toast.id)"
        class="text-black hover:opacity-75 font-bold text-sm leading-none shrink-0 cursor-pointer ml-2"
        aria-label="Dismiss notification"
      >
        &times;
      </button>
    </div>
  </div>
</template>

<script setup>
import { useToast } from '~/composables/useToast'

const { toasts, dismiss } = useToast()

const getToastClass = (type) => {
  if (type === 'success') {
    return 'bg-vh-green-light border-vh-green text-vh-green'
  }
  if (type === 'error') {
    return 'bg-vh-red-tint border-vh-red text-vh-red'
  }
  if (type === 'warning') {
    return 'bg-vh-yellow-light border-vh-yellow-border text-black'
  }
  return 'bg-white border-black text-black'
}
</script>
