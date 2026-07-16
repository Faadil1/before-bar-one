# Before Bar One — Build Report

Build date: 2026-07-16  
Status: functional prototype complete

## Product directory

`/workspace/scratch/9a51619bb5ba/before-bar-one`

## Stack

- Vite 8
- React 19
- TypeScript 7
- Inline SVG and CSS for the product surface and motion
- Vitest and Testing Library for deterministic and interaction tests
- Puppeteer Core with a local headless Chromium bundle for capture validation

## Implemented product loop

1. Load the fictional `Northline Suite · II — Crossing` manifest.
2. Run a deterministic comparison across five supplied part editions.
3. Detect that Horn in F edition `1987-F` omits an eight-bar repeat after C.
4. Open a literal eight-segment void in the Horn route.
5. Expose the exact divergence, offset, current edition, and reference edition.
6. Drag or keyboard-operate the edition lever toward `2001-R`.
7. Restore the eight segments and rerun the comparison.
8. Resolve with all parts aligned and arriving at D together.

## Honesty boundary

The interface visibly identifies all content as synthetic structural rehearsal data. It compares local fixture metadata only and does not imply notation, PDF, audio, musical-correctness, AI, catalogue, or external-integration capabilities.

## Validation results

- Unit tests: 3 comparison tests passed.
- Product interaction test: 1 complete check → mismatch → switch → repair test passed.
- TypeScript: passed.
- Production build: passed.
- Chromium capture: five states captured with no browser console errors.
- Pointer flow: the capture runner performs a real pointer drag on the range control.
- Keyboard flow: the edition lever supports arrows plus Home, End, Enter, and Space.
- Reduced motion: supported through `prefers-reduced-motion` and shorter state timing.
- Mobile: the route field is horizontally inspectable and recenters on the failure after detection.

## Captures

- `screenshots/01-ready-desktop.png`
- `screenshots/02-mismatch-desktop.png`
- `screenshots/03-switching-desktop.png`
- `screenshots/04-aligned-desktop.png`
- `screenshots/05-mismatch-mobile.png`

## Run locally

```bash
npm install
npm run dev
```

Then open `http://127.0.0.1:5173/`.

## Validation commands

```bash
npm test
npm run typecheck
npm run build
npm run capture
```

The capture command uses a local bundled headless Chromium and writes screenshots into `screenshots/`.

## Remaining limitations

- One fictional incident and one replacement edition are intentionally supported.
- No file upload, OCR, score ingestion, backend, account, or catalogue integration.
- Synthetic interface sound was intentionally omitted; the visual loop is complete without it.
- The prototype is not yet deployed to a public URL.

## Workspace integrity

The product was created inside the dedicated `before-bar-one` directory. No Agent Reach script, diagnostic, research result, prospect tracker, or outreach artifact was modified.
