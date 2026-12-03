# CUMID Cover Matcher

**Which CUMID diary are you?** It's a 30-second mood quiz that recommends a CUMID pocket diary. You can then spin, flip and open your match in 3D, and pre-order it on WhatsApp.

Built for the CUMID web development internship task round. It combines two of the suggested ideas, the **Mood-Based Cover Matcher** and the **3D Diary Cover Previewer**, with the **micro-interaction polish** (animated favourite heart, toasts, transitions) built in.

**Live demo:** _add Vercel link_ · **Walkthrough:** _add Loom link_

<!-- Add a GIF or screenshot here: docs/demo.gif -->

---

## Why this feature

CUMID sells 13 covers, all at the same price. The hard part for a shopper isn't the price. It's **choosing a cover**. This feature turns that choice into something fun and shareable, then shows a realistic preview of the diary so you can see what you're buying:

1. **Quiz → recommendation.** Four questions, written in CUMID's playful, Hinglish voice, score each cover and pick the best match (plus two runner-ups).
2. **3D preview.** A pure-CSS square diary with a **top spiral**, like the real product. You can drag to rotate it, flip it over to see the back, or tap to open the cover upwards and peek at the first page.
3. **Pre-order on WhatsApp.** The button opens WhatsApp with a filled-in order message, the same way cumid.store takes orders today, so the feature fits the current business without a backend.

## Features

- Mood quiz with deterministic scoring and tie-breaking (`src/lib/match.ts`)
- 3D diary built from CSS 3D transforms, with no WebGL or 3D libraries:
  - Drag or swipe to rotate. On touch screens, vertical swipes still scroll the page.
  - Tap or click to open the hinged-at-the-top cover.
  - Buttons for Peek inside / Flip over / Reset
- Previews for all six covers, with "Best match" and "Also you" badges
- Quantity stepper with a live total in the WhatsApp message
- Favourite heart with a particle burst, saved in `localStorage` (and safe when storage is blocked)
- Toast notifications through an accessible live region
- Staggered entrance animations and smooth cover swaps

## Accessibility

- **Semantic quiz.** Each question is a `<fieldset>`/`<legend>` holding real radio inputs, so arrow keys, Space and Enter work by default.
- **Focus management.** Focus moves to each new question heading and to the result heading, so keyboard and screen-reader users always land in the right place.
- **Keyboard-operable 3D preview.** Arrow keys rotate, and Enter or Space opens the cover. The diary's `aria-label` announces its state ("cover open, showing the back"). Every drag action also has a button.
- `role="progressbar"` with values, `aria-pressed` on toggles, `role="status"` for toasts, `<output>` for quantity
- Visible `:focus-visible` outlines everywhere, and touch targets of at least 44px
- **`prefers-reduced-motion`.** All animations and transitions are switched off, and scrolling isn't smoothed.
- Colour contrast meets WCAG AA for body text and buttons.

## Tech stack

| | |
|---|---|
| Framework | React 19 + TypeScript (strict) |
| Build | Vite |
| Styling | Tailwind CSS v4 (design tokens in `@theme`), with a small custom CSS layer for 3D transforms |
| Lint | oxlint |
| Dependencies | Only React, Tailwind and Vite; no UI, animation or 3D libraries |

The production bundle is about 78 kB of JS and 7 kB of CSS, gzipped.

## Project structure

```
src/
├── App.tsx                  # stage machine: intro → quiz → result
├── data/
│   ├── covers.ts            # cover catalogue, prices, WhatsApp number
│   └── quiz.ts              # questions + per-answer cover weights
├── lib/
│   ├── match.ts             # scoring + ranking (pure, testable)
│   ├── whatsapp.ts          # prefilled order link
│   └── storage.ts           # safe localStorage for favourites
└── components/
    ├── Intro.tsx
    ├── Quiz.tsx             # accessible radio-card quiz + progress bar
    ├── Result.tsx           # match details, stepper, CTA, cover picker
    ├── Diary3D.tsx          # CSS 3D diary: drag, keyboard, open/flip
    ├── CoverArt.tsx         # SVG stand-in cover illustrations
    ├── FavouriteButton.tsx  # heart with particle burst
    └── Toast.tsx
```

## Using the real cover artwork

The covers are drawn as lightweight SVG stand-ins. To use CUMID's real artwork, add an `image` to a cover in `src/data/covers.ts`:

```ts
{ id: 'lavender-bloom', /* … */ image: '/covers/lavender-bloom.webp' }
```

`CoverArt` then shows the image on the 3D diary and the cover picker. To add more of the 13 covers, add an entry to `COVERS` and give it weights in `quiz.ts`.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
npm run lint
```

## What I'd do next

- Add the remaining 7 covers and the real artwork
- A "share your result" card (an image made with canvas) for Instagram Stories
- Unit tests for `rankCovers` (Vitest) and an accessibility check with axe in CI
- Track quiz completion and how often the WhatsApp button is clicked, to measure the effect on sales
