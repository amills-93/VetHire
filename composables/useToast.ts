export type ToastType = 'success' | 'info' | 'warning' | 'error'

export interface ToastItem {
  id: string
  type: ToastType
  message: string
  duration?: number
}

export function useToast() {
  const toasts = useState<ToastItem[]>('global_toasts', () => [])

  const show = (message: string, type: ToastType = 'info', duration: number = 3500) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    const item: ToastItem = { id, type, message, duration }
    toasts.value.push(item)

    if (duration > 0 && import.meta.client) {
      setTimeout(() => {
        dismiss(id)
      }, duration)
    }
  }

  const success = (message: string, duration?: number) => show(message, 'success', duration)
  const info = (message: string, duration?: number) => show(message, 'info', duration)
  const warning = (message: string, duration?: number) => show(message, 'warning', duration)
  const error = (message: string, duration?: number) => show(message, 'error', duration)

  const dismiss = (id: string) => {
    toasts.value = toasts.value.filter(t => t.id !== id)
  }

  return {
    toasts,
    show,
    success,
    info,
    warning,
    error,
    dismiss
  }
}
