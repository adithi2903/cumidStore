import { useEffect } from 'react'

export interface ToastMessage {
  id: number
  text: string
}

interface ToastProps {
  toast: ToastMessage | null
  onDismiss: () => void
}

/** The live region is always mounted so screen readers announce every new message. */
export function Toast({ toast, onDismiss }: ToastProps) {
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(onDismiss, 2600)
    return () => window.clearTimeout(timer)
  }, [toast, onDismiss])

  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50">
      {toast && (
        <p
          key={toast.id}
          className="toast-in absolute left-1/2 w-max max-w-[calc(100vw-32px)] -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-cream shadow-xl"
        >
          {toast.text}
        </p>
      )}
    </div>
  )
}
