import { useState } from 'react'

interface FavouriteButtonProps {
  active: boolean
  label: string
  onToggle: () => void
}

const PARTICLES = [0, 45, 90, 135, 180, 225, 270, 315]

export function FavouriteButton({ active, label, onToggle }: FavouriteButtonProps) {
  // Bumping the key replays the burst animation on every "like".
  const [burstKey, setBurstKey] = useState(0)

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? `Remove ${label} from favourites` : `Add ${label} to favourites`}
      onClick={() => {
        if (!active) setBurstKey((k) => k + 1)
        onToggle()
      }}
      className="relative grid size-14 shrink-0 place-items-center rounded-full border-2 border-ink/10 bg-paper transition hover:border-[#ff6b8b]/60 aria-pressed:border-[#ff6b8b]/60"
    >
      <svg
        key={active ? `on-${burstKey}` : 'off'}
        viewBox="0 0 24 24"
        className={`size-6 ${active ? 'animate-pop text-[#ff4f75]' : 'text-ink/60'}`}
        aria-hidden="true"
      >
        <path
          d="M12 20.5s-7.5-4.6-9.3-9.1C1.5 8.3 3.6 4.5 7.3 4.5c2 0 3.5 1.1 4.7 2.7 1.2-1.6 2.7-2.7 4.7-2.7 3.7 0 5.8 3.8 4.6 6.9-1.8 4.5-9.3 9.1-9.3 9.1z"
          fill={active ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
      {burstKey > 0 && active && (
        <span key={burstKey} className="heart-burst pointer-events-none absolute inset-0" aria-hidden="true">
          {PARTICLES.map((a) => (
            <span key={a} style={{ ['--a' as string]: `${a}deg` }} />
          ))}
        </span>
      )}
    </button>
  )
}
