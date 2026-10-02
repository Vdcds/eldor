# Eldor 0.4.0

`eldor-0.4.0.apk` is the standalone Android release build, package `app.eldor.reader`, version code 4, Android 7.0 or newer. It embeds the reader bundle and runs without Metro. The existing development signing key is retained for this personal handoff.

- Centered profile/story layouts with the charcoal Omarchy-inspired theme and default artwork.
- PDF Options → Readable text / Original pages; direct page jumps, consistent typography and fresh scroll positions.
- Focus → tap a speech bubble/detail → pinch or drag; Whole page / Exit focus returns to the page. Artwork opens landscape.
- Options → Page appearance → Clarity / Ink applies reversible local sharpening or contrast to previews. Original files stay intact.

Typecheck, ESLint, design lint, 15 TypeScript tests, six native JUnit tests, web export, Expo Doctor (21/21), release packaging, signature and ZIP verification passed. No Android device/emulator is connected; actual PDF files, native gestures/rotation and WebView behavior need device verification. Existing PDFs without extracted text need re-importing for Readable text; Original pages remains available. Enhancement cannot reconstruct missing scan detail.

SHA-256: `2ca593c06d7ff47c515d7b2ceeff14ea13ed5813b60c3eb554ec30f4b34bf8bd`

Size: 148,293,707 bytes.
