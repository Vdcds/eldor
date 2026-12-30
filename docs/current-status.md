# Current status

## Done

- Phase 0: complete pre-bootstrap file and visual reference scan, asset manifest, design extraction, implementation sequence, and temporary Expo scaffold merge.
- Phase 1: strict TypeScript, Expo Router five-tab shell, Playfair Display and Inter loading, theme tokens, required primitive components, token-only Home placeholder, SQLite migration and native initialization, lint/format tooling, core documentation.
- Phase 1 checks: `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm lint`, `pnpm lint:design`, `pnpm format:check`, `pnpm test`, web static export, Android bundle export, and Expo Doctor (21/21 checks) passed.
- Phase 2: original runtime artwork, onboarding, editorial Home, Library, Search, series and chapters, reader and Bubble Zoom, Notes, Downloads, Profile, and settings. Active routes use feature components and the Eldor theme. A subsequent UI pass refined hierarchy, story-first surfaces, empty states, preferences, and reader controls across the active screens.
- Phase 3: Android local-file import is implemented in the Eldor APK. "Scan your phone" opens the Android system folder picker, recursively finds supported files in the user-approved folder, and imports non-duplicates into the local library. Individual file selection remains available.
- Phase 3 Android build: fixed native Kotlin API and type errors in the local-file module. `:eldor-files:compileDebugKotlin` and the previous debug APK build passed. The debug APK requires Metro, so `pnpm apk` now targets a standalone release APK with an embedded JavaScript bundle. The user reports that this APK now launches on their device; this UI pass did not rebuild or relaunch it.
- Current UI pass checks: typecheck, ESLint, design-token lint, tests, and web static export passed. No live server or APK build was run. Expo Doctor could not start because the npm registry was unreachable (`EAI_AGAIN`).
- Android screenshot follow-up: inspected five user-supplied phone screenshots. Fixed the shared animated pressable dropping chip/button background styles, set dark Android status icons on light screens, simplified empty Library/Search/Saved layouts, and made filename-derived book titles readable without changing stored filenames. Typecheck, lint, design lint, tests, and web export pass for this follow-up. No live server or APK build was run.
- Sample shelf for visual QA: Library can switch to a read-only, in-memory set of six fictional CBZ, CBR, PDF, EPUB, image, and text entries. It exercises illustrated covers, a no-cover fallback, a long title, missing author metadata, favorites, progress, grid/list, filters, and sample detail layouts. Reuses existing original Eldor art; no assets or user files were added or changed. Typecheck, lint, design lint, tests, and web static export passed. No live server or APK build was run.
- APK handoff: after a successful `pnpm apk` build, the build script verifies `app-release.apk`, prints its path, and opens the release-output folder in the desktop Files app. A failed build does not open anything. Shell syntax was checked; no APK was built for this change.
- Archive and reading-language pass: direct imports and approved-folder scans now accept image-only ZIPs as CBZ alongside CBZ and CBR. Empty or non-image ZIPs are rejected safely. Archive items default to comics/pages; `ComicInfo.xml` can mark an archive as manga, and the title detail screen lets the reader choose Book, Comic, or Manga. Books and manga use chapters; comics use pages across Library, detail, contents, and reader controls. Covers now include a shared, subtle inner paper frame. Typecheck, ESLint, design lint, and tests passed; no server, native compilation, or APK build was run.
- Book-reader pass: EPUB and text chapters now open on a calm, responsive serif reading surface with a restrained chapter marker, reader-controlled font size, paper/night themes, and tap-to-hide reader chrome. EPUB chapter names are taken from its title or first heading where available and active content is removed from Eldor's private copy before rendering. Text-bearing PDFs are extracted during import with PDFBox Android 2.0.27.0 into bounded private passages, then rendered as reflowable prose; scanned or layout-heavy pages retain the original PDF renderer. Bubble Zoom is now limited to comics. Typecheck, ESLint, design lint, and tests passed; no server, native compilation, or APK build was run.
- Build follow-up: a user-run release build caught one Kotlin condition typo in the local section resolver (`"images"` was not compared with `format`). It is corrected to `format == "images"`. No build was started by the agent to verify the correction.
- Large local imports: removed Eldor's fixed 1 GB source-file cap for CBR/CBZ and every other supported local format. The importer and archive extractor now use available storage instead, reserving 256 MB for Android while retaining the 20,000-entry and 128 MB-per-entry archive safeguards. No build was started by the agent to verify this native change.
- EPUB import follow-up: stale or optional EPUB spine references now skip without rejecting the book, provided readable chapters remain. EPUB failures are wrapped with their specific parsing reason instead of only the native `importDocument` rejection. No build was started by the agent to verify this native change.
- Native identity pass: replaced Android's generated white placeholder splash and launcher resources with Eldor's forest-and-antique-gold leaf mark. The splash is a quiet centered mark on forest, and app configuration now keeps the same icon and splash assets on future native regeneration. No APK was built for this visual-resource change.
- PDF reader refinement: PDFs now use page language throughout the library and reader, including text-extracted PDFs. Reflowed PDF content is centered in a narrow reading column with a PDF-only long-press word lookup that opens Google for `word meaning`; body text remains left-aligned for legibility. No server or APK build was run for this change.
- Reader clarity: renamed the reader's ambiguous `Save` action to `Bookmark`. It saves the current reading location only; it never downloads, copies, or modifies the source file.
- Durable-library foundation: Android can now create `Eldor Library` inside a user-chosen location. Individual file picks and explicitly selected source folders are copied into that durable folder before import, and a one-time Restore Eldor Library picker reconnects it after reinstall before re-indexing its supported files. This uses scoped Android folder permission only; no server, native compilation, or APK build was run for this change.
- MangaDex and audiobook pass: Downloads now exposes MangaDex title search and English-chapter selection. A selected chapter is saved as a manga-marked CBZ in `Eldor Library`, imported into the existing reader, and credits the returned scanlation group before download. Common local audio formats (`MP3`, `M4A`, `M4B`, `AAC`, `OGG`, `OPUS`, `WAV`, `FLAC`) import as audiobooks and open a dedicated player with seek controls, lock-screen metadata, and Android background playback configuration. Internet access is now enabled solely for the user-triggered MangaDex feature. Typecheck, ESLint, design lint, and tests pass; no server, native compilation, or APK build was run.
- Listening and reader UI pass: audiobooks now have their own shelf and no longer appear in the reading Library, Home reading carousel, Search, or offline story list. The audiobook player persists playback position, restores it, and offers speed control. Reflowed book pages use a tighter serif measure and paper controls while comics retain a compact dark toolbar. Home, story detail, import, and MangaDex discovery spacing and actions were tightened. Typecheck, ESLint, design lint, tests, and web static export pass. No server or APK build was run. Expo Doctor could not run because `expo-doctor` is not installed locally. Phone layout and native audio behavior still need verification in a user-built APK.
- Phase 2 web visual review: welcome flow, tabs, series, chapters, reader, Bubble Zoom, and secondary screens were inspected at phone-width and wider viewports. The app also opened in Expo Go on an Android phone from the LAN server on port 8082, confirming native startup and database initialization.
- Phase 2 checks: TypeScript, ESLint, design-token lint, formatting, database tests, web export, Android bundle export, and Expo Doctor (21/21 checks) pass.

## Next

- Complete iOS document-picker import and add durable folder re-scan scheduling only if users opt in.
- Review a user-built APK of the screenshot-driven changes on the physical Android device, especially selected chip/button contrast, small-screen text wrapping, reader safe areas, and Bubble Zoom gestures.

## Known limitations

- Folder scanning requires the custom Android Eldor APK. It is unavailable in Expo Go and the web preview because those runtimes do not include the local-file native module. iOS must use the Files picker; it cannot scan arbitrary device storage.
- The supplied leaf and scenic illustrations exist only in composite references. Runtime art and a vector leaf mark were created separately for the static shell.
- SQLite initialization currently runs on native targets. Expo SQLite web WASM setup and web persistence remain future work.
- A native simulator or emulator is not installed in this workspace. Android Expo Go boot was confirmed on a physical phone; static web export also renders the Phase 2 shell.
- The old `android/app/build/outputs/apk/debug/app-debug.apk` lacks an embedded JavaScript bundle and shows "Unable to load script" without Metro. The release APK will be signed with the development debug key until production signing is configured.
- Expo Doctor could not complete in this UI pass because the npm registry lookup failed (`EAI_AGAIN`). A previous attempt also reported that it could not parse `npx expo config --json --full`, while `pnpm exec expo config --json --full` succeeds.
- The latest UI changes have passed static checks and web export, but have not yet been visually verified in a rebuilt APK. Bubble Zoom still uses manually marked regions rather than automatic dialogue detection.
- Sample entries are visual previews, not importable files; the sample detail page intentionally does not open the reader. Expo Doctor was unavailable locally and the last network attempt failed with `EAI_AGAIN`.
- Repository-wide `pnpm format:check` still reports 13 older, untouched source files. Files changed in the screenshot follow-up were formatted; unrelated modules were left as they were.
- The project uses Expo SDK 57. A physical Android phone needs a matching Expo Go version; the App Store Expo Go build for physical iPhone does not include SDK 57, so iPhone testing needs a compatible build.
- Existing PDFs must be removed and imported again to gain reflowable text passages. Newly imported PDFs use source-page-sized reading sections; PDF bookmarks/table-of-contents parsing and reliable semantic chapter detection are still future work. Scanned, protected, malformed, and layout-heavy PDFs intentionally stay page-rendered.
- MangaDex requires an internet connection, only presents its public English chapter feed, and does not implement automatic/background download, account login, or other unofficial websites. Its content is supplied by uploaders; Eldor keeps the selected local CBZ but does not redistribute it.
- Audiobook position is saved in the app's private local state. Restoring only the external `Eldor Library` folder after reinstall recovers the audio files but not the prior listening position.
- CBR/CBZ manga detection uses the optional `ComicInfo.xml` Manga flag. Archives without that metadata default to Comic, and readers can change the reading kind per title.

## September 30 UI and comic import overhaul

- User-requested theme replaces forest/ivory with ink blue, cool vellum, white cover cards, and a navy reader. Bundled DM Sans replaces Inter; Lora replaces Playfair Display for literary typography and native prose. Home, shared covers, reader title alignment, and global radii were revised. Supplied reference PNGs remain unchanged.
- Comic reading adds edge-tap page turns, zoom centered on double-tap, image-aware pan bounds, fit-page/fit-width options, neighboring page previews and direct page-number jumps. Vertical mode can hide chrome and tracks pages by viewport coverage. Fixed an existing EPUB chrome-toggle script variable error.
- ZIP-based CBR files now dispatch by signature into Java ZipFile rather than libarchive. Actual RAR/RAR5 still uses libarchive. Import comic folder packages an extracted folder into one naturally ordered CBZ, optionally saving the recoverable source to Eldor Library. Temporary packaging is removed after import, and safety limits remain enforced. Invalid or unreadable archives receive actionable guidance rather than raw RAR decoder text.
- Typecheck, ESLint, design lint, existing TypeScript tests, web static export, Android debug/release Kotlin compilation and three new archive regression tests passed. Regression tests cover ZIP content named CBR, page ordering/filtering, path traversal, and invalid-file folder guidance.
- Expo Doctor ran: 18/21 checks passed. Existing issues: direct expo-modules-core dependency; missing direct expo-asset peer for expo-audio; Expo/Constants/DocumentPicker/Linking/ModulesCore/Router patch-version mismatches. These are recorded rather than silently updating the SDK in this UI pass.
- No browser surface is connected to computer-use tools, so live visual QA could not be performed. No release APK was built or installed. A rebuilt APK and physical-device checks are still needed for gestures, folder permissions, real RAR files and final layout. Damaged, password-protected or multipart RARs cannot be guaranteed to import; external extraction followed by Import comic folder is the supported fallback. Fit width is a reader-session preference, and EPUB/PDF WebView prose retains a platform serif.

## September 30 Omarchy and artwork follow-up

- The user-requested Omarchy-inspired style replaces blue/vellum with charcoal, muted blue/silver, JetBrains Mono headings and metadata, sharper shared radii and outlined selections. Library covers now sit directly above metadata. Optional paper prose keeps separate light tokens and readable dark controls. Runtime yellow highlights are removed.
- Added bundled original moonlit mountain/lake default artwork. Books, generic cover primitives, audiobook thumbnails and the player use it when covers are missing or broken. Imported covers take priority. Fallback state resets on source changes; no user metadata or reference PNGs are modified. Generation prompt and asset provenance are in the manifest.
- Bubble Zoom, its hint, focus ring and long-press marking UI are removed. Artwork mode opens image pages in landscape, width fits from the top, hides chrome, and reveals a compact fit/navigation/exit strip on tap. Pinch/pan and double-tap remain. Orientation changes are serialized; exit, hardware back, reader blur and unmount restore portrait. Legacy saved regions are preserved.
- Typecheck, ESLint, design lint, 11 tests (including two page-fit regressions), web static export and Android debug Kotlin compilation passed. Live browser checks covered Home, sample Library/detail, reader controls, width fit/fit page at 844×390, navigation/exit, and missing/broken/present audiobook cover variants. Reader checks used a temporary QA route with original comic art because web cannot import native files; the route and temporary public image were removed afterward.
- Expo Doctor: 18/21 checks passed. The same existing issues remain: direct expo-modules-core, missing direct expo-asset peer for expo-audio, and six Expo SDK patch-version mismatches. The new ScreenOrientation version matches the installed SDK. No release APK was built or installed. Rebuild with `pnpm apk` for the new native dependency; physical-phone rotation, gestures, safe areas and audio playback still need verification. iOS configuration permits portrait/landscape and requests full screen; iOS native regeneration and device verification are not available here. Web Artwork uses the viewport without rotating the browser.

## September 30 PDF and centered-layout polish (0.4.0)

- Inspected the three supplied phone screenshots. Centered the profile hero and story cover/title, reduced the oversized detail heading, and removed filename-derived trailing domain clutter while preserving real metadata titles.
- PDF Options now switches between Readable text and Original pages, retaining page index/bookmarks. PDF pages can jump directly within the reader. Prose uses bounded centered columns and consistent paragraphs; native WebView injection is idempotent and runs after DOM readiness/load, restoring chrome taps and extracted-word lookup. Section navigation resets scroll; changed adapters cannot flash stale passages.
- Added manual Focus magnification for a tapped speech bubble/detail with Whole page and Exit focus controls. Corrected double-tap centering. Artwork remains landscape mode; the removed Bubble Zoom region editor and yellow overlays stay removed.
- Added optional local Clarity and Ink previews for comics/original PDF pages, with bounded decoding, output sizes and derivative caches. Original files are untouched. Original PDF rendering uses up to 2200 pixels of width and a six-million-pixel cap. Enhancement previews have a three-million-pixel/2400-long-side cap; they sharpen/adjust contrast, without OCR or AI reconstruction.
- Aligned Expo SDK 57 patch versions, added the required direct expo-asset peer, removed direct expo-modules-core usage, and deduplicated expo-constants with a matching patch override. Expo Doctor passes 21/21 checks.
- Typecheck, ESLint (zero warnings), design-token lint and 15 TypeScript tests passed. Browser QA checked centered profile/details at 390 pixels, PDF text at phone/tablet widths, the PDF tap/word-lookup bridge via dispatched DOM events, page navigation, and Focus magnification/reset at 320 pixels. Web cannot import native files; temporary QA fixtures were removed before packaging.
- Final web static export and `pnpm apk` passed. The standalone 0.4.0 (versionCode 4) APK is at `releases/eldor-0.4.0.apk`; Android package metadata, ZIP integrity and APK v2 signature verification passed. This personal handoff retains the existing development signing key. Six native JUnit tests (archive and page-tone regressions) passed, including the final native image-processing code.

Current limits: no Android device/emulator is connected, so actual PDF imports, raster output, touch gestures, rotation, safe areas and native WebView behavior still need physical-phone verification. The attachment contained screenshots, not the failing PDF itself. Existing PDFs without extracted text need re-importing for Readable text; Original pages works from the existing source copy. Scanned/complex layouts should use Original pages. Focus is manual, and clarity controls cannot reconstruct missing source detail. PDF view/appearance/fitting are reader-session choices. Historical validation/Doctor failures above are superseded by this pass's results.

APK SHA-256: `2ca593c06d7ff47c515d7b2ceeff14ea13ed5813b60c3eb554ec30f4b34bf8bd`. File size: 148,293,707 bytes.

## Reader & Audiobook Craft + SDK 58 pass (0.5.0)

- Upgraded to Expo SDK 58 (`58.1.5`), React 19.3, React Native 0.88.2, and aligned Expo packages so Expo Go on SDK 58 runs directly.
- Reader craft & animations:
  - Interactive finger-follow swipe page turns with boundary rubber-banding, selectable **Slide**, **Page Curl** (3D perspective tilt), and **Instant** page-turn modes in `ZoomPage`, plus chapter-turn animations in `BookPage`.
  - Smooth Reanimated fade/slide transitions on `ReaderControls`, `ArtworkControls`, and `DetailControls`.
  - Live page-preview pill while scrubbing the reader slider and mirrored RTL controls/track for manga.
  - Added **Warm Sepia** and **OLED True Black** reader themes alongside **Warm Paper** and **Night**, plus **Serif / Sans / Mono** typeface, **Compact / Normal / Relaxed** line spacing, and **Narrow / Balanced / Wide** page margin controls.
  - Added a toggleable minimal `ReadingFooter` (progress bar, page/chapter percentage, clock) when reader chrome is hidden.
  - Fixed upward scrolling in `ContinuousPages`, persisted per-book reader prefs & auto-RTL for manga, added intra-chapter scroll resume, volume-key paging + keep-awake, tucked the sample shelf preview behind Settings (when library is non-empty), and added lossless `Eldor Library` state backup/restore.
- Audiobook craft:
  - Persistent `AudioPlaybackProvider` and app-wide `MiniAudioPlayer` with a hairline top progress bar and sleep-timer indicator.
  - Added `h:mm:ss` elapsed/remaining time formatting, finer playback speeds (`0.8×`–`2.5×`), and an automatic sleep timer (`15 / 30 / 45 / 60 min` or `End of track`).
- Static verification: `pnpm typecheck`, `pnpm lint` (0 errors/warnings), `pnpm lint:design`, 20/20 unit tests, static web export (29 routes), and Expo Doctor (20/20) passed.
- Standalone `0.5.0` (versionCode 5) release APK built at `releases/eldor-0.5.0.apk` (with PDFBox optional `JP2Decoder` consumer ProGuard rule in `modules/eldor-files/android/consumer-rules.pro`) and verified with `apksigner` v2.
- Published GitHub Release `v0.5.0` on `Vdcds/eldor` and launched the live marketing site at `https://eldor-web-nine.vercel.app` (`Vdcds/eldor-web`).

APK SHA-256: `f5e4369ecac755485b24343b513195f0ce64938b3b38e08fd896bb5e4569a960`. File size: 137,555,935 bytes (131 MB).

## Zero-Friction Library pass (0.6.0)

- **1-tap full-phone scan:** Added `MANAGE_EXTERNAL_STORAGE` (and `READ_EXTERNAL_STORAGE` maxSdkVersion 32 fallback) via `plugins/withEldorAndroid.js`, native `hasAllFilesAccess` / `requestAllFilesAccess` / `scanDeviceStorage` in `EldorFilesModule.kt` & `LocalFiles.kt`, and a categorized `DeviceScanResults` picker on `ImportIntroScreen`. Walks `/storage/emulated/0` while skipping system/media clutter (`Android/data`, `Android/obb`, `DCIM`, `Pictures`, `Movies`, WhatsApp media except `WhatsApp Documents`) and sorting newest downloads first.
- **"Open with Eldor" everywhere:** Registered `ACTION_VIEW` (MIME + multi-dot `pathPattern`) and `ACTION_SEND` intent filters in `plugins/withEldorAndroid.js`, handled cold-start and warm-start intents in `EldorFilesModule.kt` with `OpenableColumns.DISPLAY_NAME` resolution, and mounted `IncomingFileBridge` in `app/_layout.tsx` to import and jump directly into the reader or audiobook player.
- **Expanded comic archives & lazy in-place indexing:** Added `.cb7`, `.cbt`, `.rar`, and `.7z` support via `libarchive` (`readSupportFormatAll` + 7-Zip/TAR signature detection). Files imported from `file://` storage paths are indexed in place via `sourcePath` without duplicating originals; ZIP-based comic archives use `storageMode: "zip-lazy"` to extract only cover + `ComicInfo.xml` on import and individual pages on demand to cache.
- Verification: `pnpm typecheck`, `pnpm lint` (0 warnings), `pnpm lint:design`, 20/20 TypeScript tests, native `:eldor-files:testDebugUnitTest` (including `.cb7`/`.cbt` signature & lazy ZIP regressions), 29-route static web export, Expo Doctor (20/20), and `apksigner` v2 verification all passed.

APK SHA-256: `ad74cf05f948cc312e35c8ae0b3655e31b472c74d18c69598408bbe89e13753e`. File size: 137,585,063 bytes (131 MB).

## Automatic Update Notifications pass (0.7.0)

- **Native Android update notifications + background WorkManager check:** Added `POST_NOTIFICATIONS` in `plugins/withEldorAndroid.js`, `androidx.work:work-runtime-ktx:2.10.0`, and `UpdateNotifier.kt` (`UpdateCheckWorker` scheduled every 12 hours when connected to a network, deduplicated per version via `SharedPreferences`). Tapping the notification opens the direct APK download URL.
- **Foreground GitHub Releases checker & UI:** Added `src/services/updateVersion.ts`, `src/services/appUpdates.ts`, dismissible `UpdateBanner` on `HomeScreen`, startup check + one-time notification permission prompt in `app/_layout.tsx`, and an **App updates** check + notification toggle on `ProfileScreen`.
- Verification: `pnpm typecheck`, `pnpm lint` (0 warnings), `pnpm lint:design`, 21/21 TypeScript tests, native `:eldor-files:testDebugUnitTest` (including `UpdateNotifierTest`), 29-route static web export, Expo Doctor (20/20), and `apksigner` v2 verification all passed.

APK SHA-256: `bb7666216bb609d0280eb1c29d7aec52a3502229ebcb6fd7a707d6978a4d42a4`. File size: 137,682,102 bytes (131 MB).

## Startup crash hotfix (0.7.1)

- Reproduced `v0.7.0` startup crash on Pixel 9 Android 15 AVD: R8 stripped Room's `WorkDatabase_Impl.<init>()` inside `androidx.work:work-runtime-ktx` during `InitializationProvider.onCreate()`.
- Removed `WorkManager` / Room and replaced the 12-hour background update check with Android's native `JobScheduler` (`UpdateCheckJobService` in `modules/eldor-files/android/src/main/AndroidManifest.xml` + `UpdateNotifier.kt`, preserved in `consumer-rules.pro`).
- Verified clean uninstall → fresh install → cold start of `releases/eldor-0.7.1.apk` on Pixel 9 Android 15 AVD (1.3s cold boot, live notification permission dialog, zero `AndroidRuntime` or `ReactNativeJS` errors).

APK SHA-256: `4de58eaff2832d369f86e98bc152f96b713a8ce7d5ddd0f60e377aa3d0450bb5`. File size: 137,597,695 bytes (131 MB).

## Slim arm64-v8a APK optimization (0.7.2)

- Configured `plugins/withEldorAndroid.js` (`withGradleProperties`) to ship a lean `arm64-v8a` phone APK, enable compressed native libraries (`expo.useLegacyPackaging=true`), and exclude unused `org/bouncycastle/pqc/**` PDFBox tables — cutting the release APK from 131 MB to 35 MB (3.7× smaller).
- Verified clean install and cold start of `releases/eldor-0.7.2.apk` on Pixel 9 Android 15 AVD with zero fatal or JS errors.

APK SHA-256: `4878ed52649897af1b400d0d9e9e5d2af4536ea53e909ac114e45e5acf750b14`. File size: 37,068,353 bytes (35 MB).

## Official RARLAB UnRAR 7.3.3 native engine (0.7.3)

- Added official RARLAB UnRAR 7.3.3 C++ sources (`modules/eldor-files/android/src/main/cpp/unrar/`) compiled via Android NDK 27 + CMake 3.22.1 into `libeldor_unrar.so` (411 KB stripped `arm64-v8a`, 16 KB page-aligned) with JNI bridge `eldor_unrar.cpp` + `UnrarNative.kt` and R8 keep rules in `consumer-rules.pro`.
- Fixes `libarchive`'s *"Failed to decode the distance slot"* failure on modern WinRAR 7 / RAR5 large-dictionary and solid `.cbr` comic archives (allowing up to 1 GB RAR5 dictionaries via `UCM_LARGEDICT`, streaming output through `UCM_PROCESSDATA` directly into canonical `safeFile`-validated targets, normalizing Windows `\` entry separators, and using UTF-8 conversion on Android).
- Verification: `pnpm typecheck`, `pnpm lint` (0 warnings), `pnpm lint:design`, 21/21 TypeScript tests, `:eldor-files:testDebugUnitTest`, 29-route static web export, Expo Doctor (20/20), AND end-to-end Pixel 9 Android 15 AVD verification (cold boot + opening a genuine RAR 7.30 solid RAR5 `.cbr` via `ACTION_VIEW`, confirming `libeldor_unrar.so` loaded cleanly and rendered `Page 1 of 3` with parsed `ComicInfo.xml` metadata).

APK SHA-256: `5a8f5cabd34b2692f56e51525935b8bf47c7163b0862e636f866725de078fe10`. File size: 37,270,902 bytes (36 MB).
