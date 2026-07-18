# Bundle Builder

A React + TypeScript implementation of the "Wyze-style" security-system Bundle
Builder take-home: a 4-step accordion builder on the left and a live,
synced review panel on the right.

## Running it

Requirements: Node.js 18+.

```bash
npm install
npm run dev
```

Then open the printed local URL (usually `http://localhost:5173`).

Production build:

```bash
npm run build
npm run preview
```

## Tech stack

- **React 19 + TypeScript**, scaffolded with Vite
- **Tailwind CSS** for styling
- No external state library — a single `useReducer` + Context is enough
  for this scope and keeps the data flow easy to follow

## Project structure

```
src/
 ├── data/
 │   └── products.json        # every product, step, and the seeded selection
 ├── types/
 │   └── product.ts           # shared types
 ├── state/
 │   └── BundleContext.tsx    # reducer + context provider + localStorage load
 ├── hooks/
 │   └── useBundle.ts         # typed hook for consuming the context
 ├── utils/
 │   └── pricing.ts           # quantity/total/line-item calculations
 ├── components/
 │   ├── Accordion/           # step header, icons, expand/collapse
 │   ├── ProductCard/         # card, variant chips, placeholder image
 │   ├── QuantityStepper/     # shared +/- control (card + review panel)
 │   └── ReviewPanel/         # summary, totals, checkout, save-for-later
 └── App.tsx
```

## How selection state works

Everything is data-driven from `src/data/products.json` — there is no
per-product markup anywhere in the components. The trickiest requirement was
that **each variant of a product tracks its own quantity independently**,
while the card only ever shows/edits the *currently selected* variant's
count. The state shape reflects that directly:

```ts
selections: {
  "cam-v4": {
    activeVariantId: "white",
    variants: { white: 1, grey: 0, black: 0 }
  }
}
```

- Picking a color chip only changes `activeVariantId` — it never touches
  the `variants` quantities.
- The card's stepper reads/writes `variants[activeVariantId]`.
- The review panel iterates every `(product, variant)` pair with `qty > 0`,
  so switching the active color on a card never removes the other color's
  line from the summary.
- Products without color options use a single `"default"` variant key, so
  the rest of the app doesn't need special-casing for them.

## Decisions & tradeoffs

- **Plan step is single-select**, not a quantity control — a subscription
  tier isn't something you'd buy 3 of, so I modeled it as a radio-style
  "Select plan" choice instead of forcing it through the same
  stepper-based interaction as hardware. This also means the review panel's
  "Plan" line shows a price, not a stepper.
- **"Required" items** (the sensor hub) use a `minQuantity` on the product
  and the stepper's decrement button disables at that floor — this is the
  "disabled stepper" state called out in the brief.
- **Product photography**: rather than use real Wyze product photos (not
  mine to redistribute), each card/line uses a generated placeholder tile
  (category icon + brand gradient). Swapping in real image URLs is a
  one-line change in `products.json`.
- **Exact dollar totals in the mock**: the totals shown in the design PDF
  don't fully reconcile against the per-item prices visible in it (e.g. the
  displayed $238.81 doesn't cleanly sum from the visible line prices). I
  implemented straightforward, consistent arithmetic (sum of active prices,
  sum of compare-at prices, difference = savings) rather than reverse
  engineering the exact figures in the screenshots.
- **Financing line** ("as low as $x/mo") is illustrative — a simple
  hardware-subtotal ÷ 12, since no financing provider/logic was specified.
- **Not done / known gaps**: selected-chip visual highlighting was
  explicitly called out as not required in the brief, so it's functional
  but not styled; there's no automated test suite (given the timebox, I
  prioritized correctness of the interaction/state logic over test
  coverage).

## Persistence

"Save my system for later" writes the entire `BundleState` (selections +
open step + chosen plan) to `localStorage` under a single key. On load, the
app tries to read that key first and falls back to the seeded state from
`products.json` if nothing is saved (or storage is unavailable). Reloading
or returning later restores the system exactly as it was left.

## Responsiveness

The two-column layout (`builder` + `review panel`) collapses to a single
column below the `lg` breakpoint, and the product grid inside each step
drops from 2 columns to 1 below `sm`, so the flow stays usable down to a
phone-width viewport.
