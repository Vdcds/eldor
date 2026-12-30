package expo.modules.eldorfiles

import java.io.File

internal interface RarEntrySink {
  fun prepareEntry(entryName: String, unpackedSize: Long, isDirectory: Boolean): String?
  fun onEntryExtracted(entryName: String)
}

internal object UnrarNative {
  val isAvailable: Boolean by lazy {
    try {
      System.loadLibrary("eldor_unrar")
      true
    } catch (_: UnsatisfiedLinkError) {
      false
    }
  }

  @JvmStatic
  private external fun extractNative(
    archivePath: String,
    destinationRoot: String,
    maxEntryBytes: Long,
    reservedFreeBytes: Long,
    sink: RarEntrySink,
  )

  fun extract(
    source: File,
    destination: File,
    epub: Boolean,
    progress: (Int) -> Unit,
  ): List<String> {
    val files = mutableListOf<String>()
    var entries = 0
    val sink = object : RarEntrySink {
      override fun prepareEntry(entryName: String, unpackedSize: Long, isDirectory: Boolean): String? {
        require(++entries <= 20000) { "This archive contains too many entries (limit 20,000)." }
        if (isDirectory) return null
        val normalized = ArchiveExtractor.normalizeEntryName(entryName)
        if (normalized.isEmpty() || normalized.startsWith("__MACOSX/")) return null
        val target = ArchiveExtractor.safeFile(destination, normalized)
        if (!epub && !ArchiveExtractor.isImage(normalized) && !normalized.endsWith("ComicInfo.xml", true)) {
          return null
        }
        require(unpackedSize <= ArchiveExtractor.MAX_ENTRY_BYTES) { "An archive entry exceeds 128 MB." }
        require(!target.exists()) { "Duplicate archive path: $normalized" }
        target.parentFile?.mkdirs()
        return target.absolutePath
      }

      override fun onEntryExtracted(entryName: String) {
        val normalized = ArchiveExtractor.normalizeEntryName(entryName)
        files.add(normalized)
        if (files.size == 1 || files.size % 5 == 0) progress(files.size)
      }
    }

    extractNative(
      source.absolutePath,
      destination.absolutePath,
      ArchiveExtractor.MAX_ENTRY_BYTES,
      ArchiveExtractor.RESERVED_FREE_BYTES,
      sink,
    )
    return files.sortedWith(ArchiveExtractor.naturalOrder)
  }
}
