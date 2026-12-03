# CUMID Cover Matcher

**Which CUMID diary are you?** It's a 30-second mood quiz that recommends a CUMID pocket diary. You can then spin, flip and open your match in 3D, and pre-order it on WhatsApp.

Built for the CUMID web development internship task round. It starts from three of the suggested ideas (the **Mood-Based Cover Matcher**, the **3D Diary Cover Previewer** and the **Doodle Canvas**) and joins them into one journey that ends in a shareable Instagram Story card.

**Live demo:** _add Vercel link_ · **Walkthrough:** _add Loom link_

<!-- Add a GIF or screenshot here: docs/demo.gif -->

---

## Why this feature

CUMID sells 13 covers, all at the same price. The hard part for a shopper isn't the price. It's **choosing a cover**. This feature turns that choice into something fun and shareable, then shows a realistic preview of the diary so you can see what you're buying:

1. **Quiz → recommendation.** Four questions, written in CUMID's playful, Hinglish voice, score each cover and pick the best match (plus two runner-ups).
2. **3D preview.** A pure-CSS square diary with a **top spiral**, like the real product. You can drag to rotate it, flip it over to see the back, or tap to open the cover upwards and peek at the first page.
3. **Make it yours.** Type your name and doodle on page one, and watch both appear on the 3D diary as you go.
4. **Share it.** One tap creates a 1080×1920 Story card with your cover, your name, your doodle and "Which one are you?". Every share sends new people to the quiz.
5. **Pre-order on WhatsApp.** The button opens WhatsApp with a filled-in order message, the same way cumid.store takes orders today, so the feature fits the current business without a backend.

## Why this matters for CUMID

- **Choosing is the hard part.** All 13 covers cost the same, so the quiz turns "which one?" into a 30-second game with a clear answer.
- **Personal things get bought.** Seeing your own name and doodle inside the diary makes it feel like yours before you've paid, which helps people decide to pre-order.
- **Free reach.** Each result becomes a ready-made Story post that ends with a question and the store's name, so every share is a small ad that invites friends to take the quiz too.
- **No new systems needed.** Orders still go through WhatsApp, and there's no backend, login or payment to build.

## Features

- Mood quiz with deterministic scoring and tie-breaking (`src/lib/match.ts`)
- 3D diary built from CSS 3D transforms, with no WebGL or 3D libraries:
  - Drag or swipe to rotate. On touch screens, vertical swipes still scroll the page.
  - Tap or click to open the hinged-at-the-top cover.
  - Buttons for Peek inside / Flip over / Reset
- **A world for each cover:** the page background changes to match the cover (falling lavender petals, rising hearts, jet trails, ticked-off to-dos, a passing ghost, chai steam with marigolds). It crossfades when you switch covers.
- **Make it yours:** a name field and a doodle pad (4 pen colours, undo, clear). The name and drawing show live on the 3D diary's first page and inside cover, and are saved for next time.
- **Shareable Story card:** drawn with the Canvas API at 1080×1920, previewed in a modal, then shared through the phone's share sheet (Web Share API) or downloaded.
- Previews for all six covers, with "Best match" and "Also you" badges
- Quantity stepper with a live total in the WhatsApp message
- Favourite heart with a particle burst, saved in `localStorage` (and safe when storage is blocked)
- Toast notifications through an accessible live region
- Staggered entrance animations and smooth cover swaps

## Accessibility

- **Semantic quiz.** Each question is a `<fieldset>`/`<legend>` holding real radio inputs, so arrow keys, Space and Enter work by default.
- **Focus management.** Focus moves to each new question heading and to the result heading, so keyboard and screen-reader users always land in the right place.
- **Accessible modal.** The share preview uses the native `<dialog>` element, which traps focus, closes on Esc and returns focus afterwards. The card image has descriptive alt text.
- **Labelled personalisation.** The name field has a visible label and hint, and the pen colours are a real radio group. The doodle is optional, so the flow never depends on drawing.
- **Keyboard-operable 3D preview.** Arrow keys rotate, and Enter or Space opens the cover. The diary's `aria-label` announces its state ("cover open, showing the back"). Every drag action also has a button.
- `role="progressbar"` with values, `aria-pressed` on toggles, `role="status"` for toasts, `<output>` for quantity
- Visible `:focus-visible` outlines everywhere, and touch targets of at least 44px
- **`prefers-reduced-motion`.** All animations and transitions are switched off, the cover worlds' moving particles are removed, and scrolling isn't smoothed.
- Colour contrast meets WCAG AA for body text and buttons.

## Tech stack

| | |
|---|---|
| Framework | React 19 + TypeScript (strict) |
| Build | Vite |
| Styling | Tailwind CSS v4 (design tokens in `@theme`), with a small custom CSS layer for 3D transforms |
| Lint | oxlint |
| Graphics | CSS 3D transforms, SVG, and the Canvas API for the share card |
| Dependencies | Only React, Tailwind and Vite; no UI, animation, drawing or 3D libraries |

The production bundle is about 84 kB of JS and 8 kB of CSS, gzipped.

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
│   ├── doodle.ts            # stroke type, pen colours, smooth path builder
│   ├── shareCard.ts         # draws the 1080×1920 Story card on a canvas
│   └── storage.ts           # safe localStorage for favourites, name and doodle
└── components/
    ├── Intro.tsx
    ├── Quiz.tsx             # accessible radio-card quiz + progress bar
    ├── Result.tsx           # match details, stepper, CTA, cover picker
    ├── Diary3D.tsx          # CSS 3D diary: drag, keyboard, open/flip
    ├── DiaryPage.tsx        # first page (name + doodle), shared by diary and pad
    ├── DoodlePad.tsx        # pointer-events drawing pad
    ├── CoverWorld.tsx       # animated background for each cover
    ├── ShareDialog.tsx      # <dialog> preview with share / download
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
- A "match with your bestie" link that compares two people's results and suggests buying a pair
- Unit tests for `rankCovers` (Vitest) and an accessibility check with axe in CI
- Track quiz completion and how often the WhatsApp button is clicked, to measure the effect on sales
