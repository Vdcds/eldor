# Eldor 0.7.1

`eldor-0.7.1.apk` is the standalone Android release build, package `app.eldor.reader`, version code 8, Android 7.0 or newer (Expo SDK 58). It embeds the reader bundle and runs completely offline without Metro. Verified cold-booting cleanly on Pixel 9 (Android 15) with zero fatal or JS errors.

- **Startup crash fix (`v0.7.0` hotfix):** Replaced `WorkManager` (whose Room `WorkDatabase_Impl` constructor was stripped by R8 in `v0.7.0`) with Android's built-in `JobScheduler` (`UpdateCheckJobService`) + explicit R8 keep rule.
- **Automatic update notifications:** Native Android system notifications via a 12-hour background `JobScheduler` check + foreground GitHub Releases check whenever a newer Eldor APK is published — zero accounts, zero push server, tap the notification to download the new APK directly.
- **In-app update banner & manual check:** Displays a dismissible update card on Home with release summary and direct APK download, plus an **App updates** row and Android notification toggle in Profile.
- **Includes everything from `v0.6.0`:** 1-tap full-phone scan (`MANAGE_EXTERNAL_STORAGE`), "Open with Eldor" (`ACTION_VIEW` & `ACTION_SEND`), `.cb7`/`.cbt`/`.rar`/`.7z` support, and lightweight in-place indexing for ZIP/CBZ comics, PDFs, and audiobooks.

Typecheck, ESLint (0 warnings), design-token lint, 21 TypeScript tests, native Kotlin unit tests, static web export (29 routes), Expo Doctor (20/20), standalone release packaging, APK v2 signature verification, and live Android 15 emulator cold-boot passed.

SHA-256: `4de58eaff2832d369f86e98bc152f96b713a8ce7d5ddd0f60e377aa3d0450bb5`

Size: 137,597,695 bytes (131 MB).
