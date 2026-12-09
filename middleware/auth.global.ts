export default defineNuxtRouteMiddleware((to) => {
  if (!to.path.startsWith('/auth') && !useUser().user.value) return navigateTo('/auth/login')
})
