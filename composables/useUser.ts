export function useUser() {
  const token = useState<string | null>('auth_token', () => null)
  const user = useState<{ id?: string; email?: string; name?: string } | null>('auth_user', () => null)

  const loadFromStorage = () => {
    if (import.meta.client) {
      const storedToken = localStorage.getItem('authToken')
      if (storedToken && storedToken !== token.value) {
        token.value = storedToken
        try {
          const parts = storedToken.split('.')
          if (parts[1]) {
            const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
            const jsonPayload = decodeURIComponent(
              atob(base64)
                .split('')
                .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
            )
            const decoded = JSON.parse(jsonPayload)
            if (decoded && typeof decoded === 'object') {
              user.value = decoded
            }
          }
        } catch (e) {
          console.warn('Could not decode auth token', e)
        }
      } else if (!storedToken && localStorage.getItem('guest')) {
        user.value = { name: 'Guest' }
      }
    }
  }

  const loginAsGuest = () => {
    localStorage.setItem('guest', '1')
    user.value = { name: 'Guest' }
  }

  if (import.meta.client && !user.value) {
    loadFromStorage()
  }

  const name = computed(() => user.value?.name || 'Guest')
  const firstName = computed(() => {
    const raw = user.value?.name || 'Guest'
    const trimmed = raw.trim()
    return trimmed.split(/\s+/)[0] || 'Guest'
  })
  const lastName = computed(() => {
    const raw = user.value?.name || ''
    const parts = raw.trim().split(/\s+/)
    return parts.length > 1 ? parts.slice(1).join(' ') : ''
  })
  const email = computed(() => user.value?.email || '')

  const setUser = (newUser: { id?: string; email?: string; name?: string } | null) => {
    user.value = newUser
  }

  const logout = () => {
    token.value = null
    user.value = null
    if (import.meta.client) {
      localStorage.removeItem('authToken')
      localStorage.removeItem('guest')
    }
  }

  return {
    user,
    token,
    name,
    firstName,
    lastName,
    email,
    loadFromStorage,
    loginAsGuest,
    setUser,
    logout
  }
}
