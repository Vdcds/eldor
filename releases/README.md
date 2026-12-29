# Eldor 0.5.0

`eldor-0.5.0.apk` is the standalone Android release build, package `app.eldor.reader`, version code 5, Android 7.0 or newer (Expo SDK 58). It embeds the reader bundle and runs completely offline without Metro. The existing development signing key is retained for personal handoff.

- **Tactile page turns & animated HUD:** Live finger-follow swipes with edge rubber-banding, selectable Slide, 3D Page Curl, and Instant turn animations, smooth Reanimated fade/slide controls, live page-preview scrubbing, mirrored RTL controls for manga, and a minimal reading footer.
- **Prose craft & themes:** Four reader themes (Warm Paper, Sepia, Night Charcoal, OLED True Black), Serif / Sans / Mono typefaces, line spacing and margin presets, intra-chapter scroll resume, and reflowable PDF text with long-press word lookup.
- **Daily-driver reader fixes:** Upward scrolling restored in vertical mode, per-book reader preferences with automatic RTL for manga, volume-key page turns, keep-screen-awake, and lossless `Eldor Library` state backup & restore.
- **First-class audiobooks:** Persistent app-wide mini-player with hairline progress bar, background playback, `h:mm:ss` elapsed/remaining time, `0.8×`–`2.5×` speed selector, and automatic sleep timer (`15 / 30 / 45 / 60 min` or `End of track`).

Typecheck, ESLint (0 warnings), design-token lint, 20 TypeScript tests, static web export (29 routes), Expo Doctor (20/20), standalone release packaging, and APK v2 signature verification passed.

SHA-256: `f5e4369ecac755485b24343b513195f0ce64938b3b38e08fd896bb5e4569a960`

Size: 137,555,935 bytes (131 MB).
