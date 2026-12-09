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
      }
    }
  }

  if (import.meta.client && !user.value) {
    loadFromStorage()
  }

  const name = computed(() => user.value?.name || 'Jane Doe')
  const firstName = computed(() => {
    const raw = user.value?.name || 'Jane'
    const trimmed = raw.trim()
    return trimmed.split(/\s+/)[0] || 'Jane'
  })
  const lastName = computed(() => {
    const raw = user.value?.name || 'Jane Doe'
    const parts = raw.trim().split(/\s+/)
    return parts.length > 1 ? parts.slice(1).join(' ') : 'Doe'
  })
  const email = computed(() => user.value?.email || 'jane.doe@email.com')

  const setUser = (newUser: { id?: string; email?: string; name?: string } | null) => {
    user.value = newUser
  }

  const logout = () => {
    token.value = null
    user.value = null
    if (import.meta.client) {
      localStorage.removeItem('authToken')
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
    setUser,
    logout
  }
}
