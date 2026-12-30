# Eldor

**One place. Every story.**

Eldor is a local-first reading app for comics, manga, books, PDFs, EPUBs, CBZ/CBR archives, documents, and audiobooks — built with Expo / React Native in an Omarchy-inspired dark charcoal aesthetic, with zero accounts and zero cloud uploads.

- **Website:** [eldor-web-nine.vercel.app](https://eldor-web-nine.vercel.app) ([source](https://github.com/Vdcds/eldor-web))
- **Android APK:** [Latest Release (`v0.7.3`)](https://github.com/Vdcds/eldor/releases/latest)

## Highlights (`0.7.3`)

- **Official RARLAB UnRAR 7.3.3 native engine:** Bundles RARLAB's official C++ UnRAR 7.3.3 decoder (`libeldor_unrar.so`) via Android NDK/CMake so modern WinRAR 7 / RAR5 large-dictionary & solid `.cbr` Deluxe Edition comics unpack reliably (fixing `libarchive`'s *"Failed to decode the distance slot"* error), while keeping fast on-demand `ZipFile` for CBZ and `libarchive` for CB7/7Z/CBT.

- **Automatic update notifications:** Checks GitHub Releases quietly in the background (12-hour Android `JobScheduler` service + on-open check) and sends a native Android notification + calm in-app Home banner whenever a newer Eldor APK drops — zero push servers, zero accounts, one tap to download. Includes a manual **App updates** check in Profile.
- **1-tap full-phone scan & zero-duplicate indexing:** Grant Android "All files access" once and scan your entire phone in seconds — automatically finding scattered comics, manga, EPUBs, PDFs, and audiobooks across `Download/`, `Telegram/`, `WhatsApp Documents/`, `Documents/`, and `Books/` while skipping system/media clutter. ZIP/CBZ comics, PDFs, and audiobooks are indexed **in place** with zero duplicated storage and on-demand page loading.
- **"Open with Eldor" everywhere:** Tap any PDF, EPUB, CBZ, CBR, CB7, CBT, RAR, 7Z, text, or audiobook file in Files, Chrome Downloads, Telegram, or WhatsApp and choose **Open with Eldor** (or **Share → Eldor**) to jump straight into the reader.
- **Expanded archive support:** Full support for **CBZ, CBR, CB7, CBT, RAR, 7Z, image ZIPs, comic folders, PDF, EPUB, TXT, MD, images, and audiobooks** (`MP3`, `M4A`, `M4B`, `AAC`, `OGG`, `OPUS`, `WAV`, `FLAC`). Original files are never modified.
- **Tactile reader & page-turn animations:** Finger-follow swipe turns with boundary rubber-banding, selectable **Slide**, **Page curl**, and **Instant** page turns, animated HUD, live scrubber preview, RTL auto-detection & mirrored controls for manga, volume-key paging, keep-screen-awake, and an optional minimal reading footer.
- **Prose craft & themes:** Four reader themes (**Warm Paper**, **Sepia**, **Night Charcoal**, **OLED True Black**), **Serif / Sans / Mono** typefaces, line spacing & margin controls, intra-chapter scroll resume, and reflowable PDF text with long-press word lookup.
- **Comics & artwork tools:** **Focus** magnification for speech bubbles, landscape **Artwork** mode, and reversible local **Clarity** / **Ink** page enhancement previews.
- **First-class audiobooks:** Separate listening shelf, persistent app-wide mini-player with progress bar, background playback + lock-screen metadata, `h:mm:ss` elapsed/remaining time, `0.8×`–`2.5×` speed selector, and automatic sleep timer (`15 / 30 / 45 / 60 min` or `End of track`).
- **Durable local-first storage:** Optional `Eldor Library` folder backup & lossless state restore (progress, bookmarks, notes, per-book preferences, and audio timestamps) plus MangaDex discovery.

## Setup

Use Node.js 22.13 or newer and `pnpm`. Run `pnpm install`, then `pnpm apk` to build a standalone Android release APK at `android/app/build/outputs/apk/release/app-release.apk`. The release build embeds the JavaScript bundle, so it runs offline without Metro. The current release configuration signs with the development debug key; use a production signing key before distributing publicly.

Expo Go (SDK 58) and the web preview let you inspect the UI and sample shelf, but do not include Eldor's custom `EldorFiles` native Android module for local scanning and importing. On Android, **Scan your phone** opens the system folder picker so you explicitly approve the folder Eldor indexes.

## Checks

- `pnpm typecheck` — strict TypeScript
- `pnpm lint` — Expo ESLint
- `pnpm lint:design` — raw color, inline style, and shadow guard
- `pnpm test` — library, reader geometry, reflow, theme, and audiobook regressions
- `pnpm format:check` — formatting
- `pnpm exec expo export --platform web` — static web bundle
- `npx expo-doctor` — native dependency compatibility

## Structure

`app/` contains thin Expo Router routes. `src/features/` holds feature screens and components. `src/components/primitives/` and `src/theme/` define the shared visual system. `modules/eldor-files/` houses the native Android file, archive, PDF, and image-enhancement module. `assets/reference/` contains untouched visual references, and `assets/runtime/` contains original artwork; see [docs/asset-manifest.md](docs/asset-manifest.md).

Product direction and build history live in [ELDOR_ASTRA_MASTER_BUILD_PLAN.md](ELDOR_ASTRA_MASTER_BUILD_PLAN.md), [docs/architecture.md](docs/architecture.md), [docs/design-system.md](docs/design-system.md), and [docs/current-status.md](docs/current-status.md).
