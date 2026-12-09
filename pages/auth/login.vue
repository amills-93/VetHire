<template>
  <div class="min-h-screen bg-canvas flex flex-col font-mono">
    <AppHeader :show-logout="false" />

    <div class="flex-1 flex items-center justify-center p-6">
      <div class="w-full max-w-md bg-white border border-vh-gray-border p-8 space-y-6">
        <h1 class="text-xl font-bold text-center text-black tracking-tight">
          Log in to VetHire
        </h1>

        <p
          v-if="registered"
          role="status"
          class="border border-vh-green-subtle bg-vh-green-light text-vh-green px-3 py-2 text-xs text-center"
        >
          Account created. Log in to continue.
        </p>

        <form @submit.prevent="handleLogin" class="space-y-4">
          <div>
            <label class="block text-xs text-black mb-1.5">Email</label>
            <input
              type="email"
              v-model="email"
              placeholder="you@email.com"
              class="w-full bg-white border border-vh-gray-border focus:border-vh-blue-focus focus:ring-1 focus:ring-vh-blue-focus outline-none px-3 py-2 text-sm text-black"
              required
            />
          </div>

          <div>
            <label class="block text-xs text-black mb-1.5">Password</label>
            <input
              type="password"
              v-model="password"
              placeholder="Enter your password"
              class="w-full bg-white border border-vh-gray-border focus:border-vh-blue-focus focus:ring-1 focus:ring-vh-blue-focus outline-none px-3 py-2 text-sm text-black"
              required
            />
          </div>

          <div class="flex items-center justify-center pt-1">
            <label class="flex items-center gap-2 cursor-pointer text-xs text-black select-none">
              <input
                type="checkbox"
                v-model="rememberMe"
                class="w-3.5 h-3.5 accent-vh-green border border-black rounded-none"
              />
              <span>Remember me</span>
            </label>
          </div>

          <p v-if="errorMessage" role="alert" class="border border-vh-red-border bg-vh-red-tint text-vh-red px-3 py-2 text-xs">
            {{ errorMessage }}
          </p>

          <button
            type="submit"
            :disabled="!isFormValid || isLoading"
            class="w-full py-2.5 text-sm font-medium text-white transition-colors cursor-pointer text-center"
            :class="isFormValid ? 'bg-vh-green hover:bg-vh-green-hover' : 'bg-vh-gray cursor-not-allowed'"
          >
            {{ isLoading ? 'Logging in...' : 'Log in' }}
          </button>
        </form>

        <div class="flex items-center justify-between text-xs text-vh-blue pt-2">
          <a href="#" @click.prevent="forgotPasswordPrompt" class="hover:underline">
            Forgot password?
          </a>
          <NuxtLink to="/auth/signup" class="hover:underline">
            New here? Create an account
          </NuxtLink>
        </div>

        <button type="button" @click="continueAsGuest" class="w-full py-2.5 text-sm font-medium text-black border border-vh-gray-border hover:bg-canvas cursor-pointer">
          Continue as guest
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useUser } from '~/composables/useUser'
import { useToast } from '~/composables/useToast'

const { loadFromStorage, loginAsGuest } = useUser()
const { loadFromStorage: loadResume } = useResume()
const toast = useToast()
const router = useRouter()
const route = useRoute()

const registered = computed(() => route.query.registered === '1')
const email = ref(route.query.email ? String(route.query.email) : '')
const password = ref('')
const rememberMe = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')

const isFormValid = computed(() => {
  return email.value.trim().length > 0 && password.value.trim().length > 0
})

const handleLogin = async () => {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const res = await $fetch('/api/auth/login', {
      method: 'POST',
      body: { email: email.value, password: password.value }
    })
    localStorage.removeItem('guest')
    localStorage.setItem('authToken', res.token)
    loadFromStorage()
    loadResume()
    router.push('/')
  } catch (err) {
    errorMessage.value = err?.data?.statusMessage || 'Could not log in. Please try again.'
  } finally {
    isLoading.value = false
  }
}

const continueAsGuest = () => {
  loginAsGuest()
  loadResume()
  router.push('/')
}

const forgotPasswordPrompt = () => {
  toast.info('Password reset instructions sent to ' + (email.value || 'your email'))
}
</script>
