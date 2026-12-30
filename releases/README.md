# Eldor 0.6.0

`eldor-0.6.0.apk` is the standalone Android release build, package `app.eldor.reader`, version code 6, Android 7.0 or newer (Expo SDK 58). It embeds the reader bundle and runs completely offline without Metro. The existing development signing key is retained for personal handoff.

- **1-tap full-phone scan:** Uses Android "All files access" (`MANAGE_EXTERNAL_STORAGE`) to find scattered comics, manga, EPUBs, PDFs, and audiobooks across Downloads, Telegram, WhatsApp Documents, Documents, and Books in seconds — with categorized selection chips and folder breadcrumbs. SAF folder-picking and individual file picking remain available.
- **Lightweight in-place indexing:** Scanned ZIP/CBZ archives, PDFs, and audiobooks are indexed directly from their location on your phone without duplicating large files; ZIP comic pages extract on demand to cache.
- **"Open with Eldor" everywhere:** Registered `ACTION_VIEW` and `ACTION_SEND` Android intent filters (MIME types + multi-dot filename patterns) so tapping any PDF, EPUB, CBZ, CBR, CB7, CBT, RAR, 7Z, or audiobook in Files, Chrome, Telegram, or WhatsApp opens straight into the reader.
- **Expanded comic archives:** Added `.cb7`, `.cbt`, `.rar`, and `.7z` archive support via libarchive alongside `.cbz` and `.cbr`.

Typecheck, ESLint (0 warnings), design-token lint, 20 TypeScript tests, native Kotlin unit tests, static web export (29 routes), Expo Doctor (20/20), standalone release packaging, and APK v2 signature verification passed.

SHA-256: `ad74cf05f948cc312e35c8ae0b3655e31b472c74d18c69598408bbe89e13753e`

Size: 137,585,063 bytes (131 MB).
