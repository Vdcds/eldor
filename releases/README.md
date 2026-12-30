# Eldor 0.7.3

`eldor-0.7.3.apk` is the standalone `arm64-v8a` Android release build, package `app.eldor.reader`, version code 10, Android 7.0 or newer (Expo SDK 58). It embeds the reader bundle and runs completely offline without Metro. Verified cold-booting cleanly and extracting a real WinRAR 7.30 RAR5 solid `.cbr` comic end-to-end on Pixel 9 (Android 15) with zero errors.

- **Official RARLAB UnRAR 7.3.3 native engine (`libeldor_unrar.so`):** Replaces `libarchive` for all RAR/RAR5 `.cbr` and `.rar` archives so modern WinRAR 7 / RAR5 solid & large-dictionary comics (such as Deluxe Editions that previously failed with *"Failed to decode the distance slot"*) unpack cleanly, with full UTF-8 filename support, Windows backslash normalization, and 16 KB page alignment.
- **Lean 36 MB `arm64-v8a` APK:** Ships compressed native libraries (`expo.useLegacyPackaging=true`) with unused PDFBox BouncyCastle post-quantum tables excluded so mobile downloads complete quickly.
- **Automatic update notifications:** Native Android system notifications via a 12-hour background `JobScheduler` check + foreground GitHub Releases check whenever a newer Eldor APK is published — zero accounts, zero push server, tap the notification to download the new APK directly.
- **Zero-Friction Library:** 1-tap full-phone scan (`MANAGE_EXTERNAL_STORAGE`), "Open with Eldor" (`ACTION_VIEW` & `ACTION_SEND`), `.cb7`/`.cbt`/`.rar`/`.7z` support, and lightweight in-place indexing for ZIP/CBZ comics, PDFs, and audiobooks.

SHA-256: `5a8f5cabd34b2692f56e51525935b8bf47c7163b0862e636f866725de078fe10`

Size: 37,270,902 bytes (36 MB).
