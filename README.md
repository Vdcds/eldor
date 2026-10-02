# Eldor

Eldor is a local-first reading app for comics, manga, books, PDFs, EPUBs, CBZ/CBR archives, and documents. The product direction and phase order live in `ELDOR_ASTRA_MASTER_BUILD_PLAN.md`. The Android Eldor APK can scan a user-selected folder and its subfolders for supported local reading files, then add them to the library.

## Setup

Use Node.js 22.13 or newer and pnpm. Run `pnpm install`, then `pnpm apk` to build a standalone Android APK at `android/app/build/outputs/apk/release/app-release.apk`. The release build embeds the JavaScript bundle, so it does not need Metro when installed. The existing `app-debug.apk` requires Metro and is not suitable for offline use. The current release configuration signs with the development debug key; use a production signing key before distributing publicly. Expo Go and the web preview do not include Eldor's local-file module, so scanning and importing are unavailable there. On Android, **Scan your phone** opens the import screen, where **Allow files** opens the system folder picker. Tap **Use this folder**, then **Allow**; Eldor can inspect that folder and its subfolders. iOS must use the Files picker because iOS does not permit arbitrary device-wide scanning.

## Checks

- `pnpm typecheck` — strict TypeScript
- `pnpm lint` — Expo ESLint
- `pnpm lint:design` — raw color, inline style, and shadow guard
- `pnpm test` — library, reader geometry, and PDF reflow regressions
- `pnpm format:check` — formatting
- `pnpm exec expo export --platform web` — web bundle
- `pnpm dlx expo-doctor` — native dependency compatibility

## Structure

`app/` contains thin Expo Router routes. `src/features/` holds screen composition. `src/components/primitives/` and `src/theme/` define the shared visual system. `src/fixtures/` supplies Phase 2 sample content. `src/db/` contains domain types, migrations, and initialization. `assets/reference/` contains untouched visual references, and `assets/runtime/` contains original Phase 2 artwork; see `docs/asset-manifest.md`.

The supported import formats are PDF, EPUB, CBZ, CBR, text, Markdown, and individual JPG, JPEG, PNG, or WebP images. The original selected files are never modified.

## Reading PDFs and artwork

In the reader, open **Options → PDF view**. **Readable text** offers centered reflowed prose for text-bearing PDFs; **Original pages** preserves illustrations, columns and speech bubbles. Scanned PDFs stay image-based. **Pages** previews nearby pages and jumps to any page number.

For individual speech bubbles, select **Focus**, then tap the bubble. Pinch to resize, drag to explore, and use **Whole page** or **Exit focus** to return. **Artwork** opens landscape viewing. In **Options → Page appearance**, **Clarity** sharpens and **Ink** boosts monochrome contrast on a private preview. These controls leave source files intact and cannot reconstruct missing scan detail.

The verified Android handoff and device-testing limits are recorded in `docs/current-status.md`.
