import { useEffect, useId, useRef, type MouseEvent } from 'react'

export type ShareState = { status: 'loading' } | { status: 'ready'; blob: Blob; url: string }

interface ShareDialogProps {
  state: ShareState | null
  coverName: string
  fileName: string
  shareText: string
  onClose: () => void
  onMessage: (text: string) => void
}

/** Modal preview of the share card, with native share (phones) and download. */
export function ShareDialog({ state, coverName, fileName, shareText, onClose, onMessage }: ShareDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const isOpen = state !== null

  // <dialog>.showModal() gives us the focus trap, Esc to close and inert background for free.
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (isOpen && !dialog.open) dialog.showModal()
    if (!isOpen && dialog.open) dialog.close()
  }, [isOpen])

  const file = state?.status === 'ready' ? new File([state.blob], fileName, { type: 'image/png' }) : null
  const canShare = Boolean(file && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] }))

  async function handleShare() {
    if (!file) return
    try {
      await navigator.share({ files: [file], text: shareText })
      onMessage('Shared ✨')
    } catch (e) {
      if ((e as Error).name !== 'AbortError') onMessage('Sharing didn’t work. Try Download instead.')
    }
  }

  function handleBackdropClick(e: MouseEvent<HTMLDialogElement>) {
    if (e.target === e.currentTarget) ref.current?.close()
  }

  const button =
    'flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 font-semibold transition hover:-translate-y-0.5 active:translate-y-0'

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={handleBackdropClick}
      className="m-auto max-h-[calc(100dvh-32px)] w-[min(400px,calc(100vw-32px))] overflow-y-auto rounded-3xl bg-cream p-5 text-ink shadow-2xl backdrop:bg-ink/50 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id={titleId} className="font-display text-2xl font-semibold">
          Your diary card
        </h2>
        <button
          type="button"
          onClick={() => ref.current?.close()}
          aria-label="Close"
          className="grid size-10 place-items-center rounded-full text-xl text-ink-soft transition hover:bg-ink/5 hover:text-ink"
        >
          ×
        </button>
      </div>
      <p className="mt-1 text-sm text-ink-soft">Post it to your story and see which diary your friends get.</p>

      <div className="mx-auto mt-4 aspect-[9/16] max-h-[58dvh] overflow-hidden rounded-2xl bg-lavender-soft shadow-inner">
        {state?.status === 'ready' ? (
          <img src={state.url} alt={`Share card: my CUMID diary is ${coverName}.`} className="h-full w-full object-contain" />
        ) : (
          <div role="status" className="grid h-full place-items-center text-ink-soft">
            <span className="animate-pulse">Making your card…</span>
          </div>
        )}
      </div>

      <div className="mt-4 flex gap-3">
        {canShare && (
          <button type="button" onClick={handleShare} className={`${button} bg-lavender-deep text-white shadow-lg shadow-lavender-deep/25`}>
            Share
          </button>
        )}
        {state?.status === 'ready' ? (
          <a
            href={state.url}
            download={fileName}
            onClick={() => onMessage('Saved! Post it to your story ✨')}
            className={`${button} ${canShare ? 'border-2 border-ink/15 bg-paper' : 'bg-lavender-deep text-white shadow-lg shadow-lavender-deep/25'}`}
          >
            Download
          </a>
        ) : (
          <span className={`${button} cursor-wait bg-ink/10 text-ink-soft`} aria-hidden="true">
            Download
          </span>
        )}
      </div>
    </dialog>
  )
}
