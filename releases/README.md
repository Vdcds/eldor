# Eldor 0.7.0

`eldor-0.7.0.apk` is the standalone Android release build, package `app.eldor.reader`, version code 7, Android 7.0 or newer (Expo SDK 58). It embeds the reader bundle and runs completely offline without Metro. The existing development signing key is retained for personal handoff.

- **Automatic update notifications:** Native Android system notifications via a 12-hour background WorkManager check + foreground GitHub Releases check whenever a newer Eldor APK is published — zero accounts, zero push server, tap the notification to download the new APK directly.
- **In-app update banner & manual check:** Displays a dismissible update card on Home with release summary and direct APK download, plus an **App updates** row and Android notification toggle in Profile.
- **Includes everything from `v0.6.0`:** 1-tap full-phone scan (`MANAGE_EXTERNAL_STORAGE`), "Open with Eldor" (`ACTION_VIEW` & `ACTION_SEND`), `.cb7`/`.cbt`/`.rar`/`.7z` support, and lightweight in-place indexing for ZIP/CBZ comics, PDFs, and audiobooks.

Typecheck, ESLint (0 warnings), design-token lint, 21 TypeScript tests, native Kotlin unit tests (including `UpdateNotifierTest`), static web export (29 routes), Expo Doctor (20/20), standalone release packaging, and APK v2 signature verification passed.

SHA-256: `bb7666216bb609d0280eb1c29d7aec52a3502229ebcb6fd7a707d6978a4d42a4`

Size: 137,682,102 bytes (131 MB).
