# Eldor 0.7.2

`eldor-0.7.2.apk` is the standalone `arm64-v8a` Android release build, package `app.eldor.reader`, version code 9, Android 7.0 or newer (Expo SDK 58). It embeds the reader bundle and runs completely offline without Metro. Verified cold-booting cleanly on Pixel 9 (Android 15) with zero fatal or JS errors.

- **3.7× smaller APK (131 MB → 35 MB):** Ships a lean `arm64-v8a` phone build with compressed native libraries (`expo.useLegacyPackaging=true`) and unused PDFBox BouncyCastle post-quantum tables excluded so mobile downloads complete in seconds.
- **Automatic update notifications:** Native Android system notifications via a 12-hour background `JobScheduler` check + foreground GitHub Releases check whenever a newer Eldor APK is published — zero accounts, zero push server, tap the notification to download the new APK directly.
- **Zero-Friction Library:** 1-tap full-phone scan (`MANAGE_EXTERNAL_STORAGE`), "Open with Eldor" (`ACTION_VIEW` & `ACTION_SEND`), `.cb7`/`.cbt`/`.rar`/`.7z` support, and lightweight in-place indexing for ZIP/CBZ comics, PDFs, and audiobooks.

SHA-256: `4878ed52649897af1b400d0d9e9e5d2af4536ea53e909ac114e45e5acf750b14`

Size: 37,068,353 bytes (35 MB).
