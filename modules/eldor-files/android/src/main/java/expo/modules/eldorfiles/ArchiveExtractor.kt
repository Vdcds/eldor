package expo.modules.eldorfiles

import java.io.File
import java.nio.ByteBuffer
import java.util.zip.ZipFile
import me.zhanghai.android.libarchive.Archive
import me.zhanghai.android.libarchive.ArchiveEntry

data class ZipInspection(
  val images: List<String>,
  val comicInfoEntry: String?,
)

object ArchiveExtractor {
  const val RESERVED_FREE_BYTES = 256L * 1024 * 1024
  const val MAX_ENTRY_BYTES = 128L * 1024 * 1024
  private val imageExtensions = setOf("jpg", "jpeg", "png", "webp", "gif", "bmp", "avif")
  fun isImage(name: String) = name.substringAfterLast('.', "").lowercase() in imageExtensions

  fun normalizeEntryName(raw: String): String {
    var normalized = raw.replace('\\', '/')
    while (normalized.startsWith("./")) normalized = normalized.removePrefix("./")
    return normalized
  }

  fun safeFile(root: File, name: String): File {
    require(!name.startsWith('/') && !name.contains('\\') && !name.contains('\u0000')) { "Unsafe archive path" }
    val result = File(root, name).canonicalFile
    require(result.path.startsWith(root.canonicalPath + File.separator)) { "Archive path leaves the book folder" }
    return result
  }

  // Numeric segments are compared without integer conversion (arbitrarily long page numbers).
  val naturalOrder = Comparator<String> { a, b ->
    val pattern = Regex("[0-9]+|[^0-9]+")
    val left = pattern.findAll(a.lowercase()).map { it.value }.toList()
    val right = pattern.findAll(b.lowercase()).map { it.value }.toList()
    var result = 0
    for (i in 0 until minOf(left.size, right.size)) {
      val x = left[i]; val y = right[i]
      result = if (x[0].isDigit() && y[0].isDigit()) {
        val nx = x.trimStart('0').ifEmpty { "0" }; val ny = y.trimStart('0').ifEmpty { "0" }
        nx.length.compareTo(ny.length).takeIf { it != 0 } ?: nx.compareTo(ny)
      } else x.compareTo(y)
      if (result != 0) break
    }
    if (result != 0) result else left.size.compareTo(right.size).takeIf { it != 0 } ?: a.compareTo(b)
  }

  fun isZipArchive(source: File): Boolean {
    if (!source.isFile || source.length() < 4) return false
    val header = source.inputStream().use { input -> ByteArray(4).also { input.read(it) } }
    return header[0] == 0x50.toByte() && header[1] == 0x4b.toByte()
  }

  fun isRarArchive(source: File): Boolean {
    if (!source.isFile || source.length() < 7) return false
    val header = source.inputStream().use { input -> ByteArray(7).also { input.read(it) } }
    return header[0] == 0x52.toByte() && header[1] == 0x61.toByte() &&
      header[2] == 0x72.toByte() && header[3] == 0x21.toByte() &&
      header[4] == 0x1a.toByte() && header[5] == 0x07.toByte()
  }

  fun isSupportedArchiveSignature(source: File): Boolean {
    if (!source.isFile || source.length() < 6) return false
    val header = ByteArray(265)
    val read = source.inputStream().use { it.read(header) }
    if (read < 6) return false
    // ZIP (PK)
    if (header[0] == 0x50.toByte() && header[1] == 0x4b.toByte()) return true
    // RAR / RAR5 (Rar!)
    if (header[0] == 0x52.toByte() && header[1] == 0x61.toByte() &&
      header[2] == 0x72.toByte() && header[3] == 0x21.toByte()) return true
    // 7-Zip (7z\xBC\xAF\x27\x1C)
    if (header[0] == 0x37.toByte() && header[1] == 0x7a.toByte() &&
      header[2] == 0xbc.toByte() && header[3] == 0xaf.toByte() &&
      header[4] == 0x27.toByte() && header[5] == 0x1c.toByte()) return true
    // GZIP / BZIP2 / XZ (compressed TAR/CBT)
    if (header[0] == 0x1f.toByte() && header[1] == 0x8b.toByte()) return true
    if (header[0] == 0x42.toByte() && header[1] == 0x5a.toByte() && header[2] == 0x68.toByte()) return true
    if (header[0] == 0xfd.toByte() && header[1] == 0x37.toByte() &&
      header[2] == 0x7a.toByte() && header[3] == 0x58.toByte() &&
      header[4] == 0x5a.toByte() && header[5] == 0x00.toByte()) return true
    // POSIX TAR ("ustar" at offset 257)
    if (read >= 262 &&
      header[257] == 'u'.code.toByte() && header[258] == 's'.code.toByte() &&
      header[259] == 't'.code.toByte() && header[260] == 'a'.code.toByte() &&
      header[261] == 'r'.code.toByte()) return true
    return false
  }

  fun inspectZip(source: File): ZipInspection {
    val images = mutableListOf<String>()
    var comicInfo: String? = null
    val scratchRoot = File(source.parentFile ?: File("."), "zip-check")
    ZipFile(source).use { zip ->
      val entries = zip.entries()
      var visited = 0
      while (entries.hasMoreElements()) {
        val entry = entries.nextElement()
        require(++visited <= 20000) { "This archive contains too many entries (limit 20,000)." }
        if (entry.isDirectory || entry.name.startsWith("__MACOSX/")) continue
        safeFile(scratchRoot, entry.name)
        require(entry.size <= MAX_ENTRY_BYTES) { "An archive entry exceeds 128 MB." }
        if (entry.name.endsWith("ComicInfo.xml", true)) {
          if (comicInfo == null) comicInfo = entry.name
        } else if (isImage(entry.name)) {
          images.add(entry.name)
        }
      }
    }
    return ZipInspection(images.sortedWith(naturalOrder), comicInfo)
  }

  fun extractZipEntry(source: File, entryName: String, destinationRoot: File): File {
    val target = safeFile(destinationRoot, entryName)
    if (target.isFile && target.length() > 0) return target
    ZipFile(source).use { zip ->
      val entry = zip.getEntry(entryName) ?: error("This page is missing from the archive: $entryName")
      require(!entry.isDirectory) { "Archive entry is not a file: $entryName" }
      require(entry.size <= MAX_ENTRY_BYTES) { "An archive entry exceeds 128 MB." }
      target.parentFile?.mkdirs()
      val temp = File(target.parentFile, ".tmp-${System.nanoTime()}-${target.name}")
      try {
        zip.getInputStream(entry).use { input ->
          temp.outputStream().use { output ->
            val buffer = ByteArray(65536)
            var total = 0L
            while (true) {
              val count = input.read(buffer)
              if (count < 0) break
              total += count
              require(total <= MAX_ENTRY_BYTES) { "An archive entry exceeds 128 MB." }
              require(destinationRoot.usableSpace >= count + RESERVED_FREE_BYTES) {
                "Not enough free space to open this page. Eldor keeps 256 MB free for your phone."
              }
              output.write(buffer, 0, count)
            }
            require(entry.size < 0 || total == entry.size) { "Incomplete ZIP entry: $entryName" }
          }
        }
        if (!temp.renameTo(target)) {
          temp.copyTo(target, overwrite = true)
          temp.delete()
        }
      } catch (error: Throwable) {
        temp.delete()
        throw error
      }
    }
    return target
  }

  fun extract(source: File, destination: File, epub: Boolean, progress: (Int) -> Unit): List<String> {
    destination.mkdirs()
    // Dispatch by bytes, never by .cbr/.cbz/.cb7/.cbt extension alone.
    if (isZipArchive(source)) {
      return extractZip(source, destination, epub, progress)
    }
    if (isRarArchive(source) && UnrarNative.isAvailable) {
      return try {
        UnrarNative.extract(source, destination, epub, progress)
      } catch (error: IllegalStateException) {
        // Propagate cancellations directly without wrapping as an archive error.
        throw error
      } catch (error: Exception) {
        val message = error.message ?: "unreadable RAR archive"
        if (message.contains("Not enough free space", ignoreCase = true) ||
            message.contains("Password-protected", ignoreCase = true) ||
            message.contains("split multi-part", ignoreCase = true)) {
          throw IllegalArgumentException(message, error)
        }
        throw IllegalArgumentException(
          "This RAR archive could not be unpacked ($message). It may be damaged, encrypted, or part of a split archive. Extract it with an archive app and choose Import comic folder.",
          error,
        )
      }
    }
    require(isSupportedArchiveSignature(source)) {
      "This file is not a supported ZIP, RAR, 7-Zip, or TAR comic archive. If it is already extracted, choose Import comic folder."
    }
    val archive = Archive.readNew()
    val files = mutableListOf<String>()
    var entries = 0
    try {
      Archive.readSupportFilterAll(archive)
      Archive.readSupportFormatAll(archive)
      Archive.readOpenFileName(archive, source.path.toByteArray(Charsets.UTF_8), 65536)
      val bytes = ByteArray(65536)
      val buffer = ByteBuffer.wrap(bytes)
      while (true) {
        val entry = Archive.readNextHeader(archive)
        if (entry == 0L) break
        require(++entries <= 20000) { "This archive contains too many entries (limit 20,000)." }
        val rawName = ArchiveEntry.pathnameUtf8(entry)
          ?: ArchiveEntry.pathname(entry)?.let { String(it, Charsets.UTF_8) }
          ?: error("Archive entry has no path.")
        val name = normalizeEntryName(rawName)
        val target = safeFile(destination, name)
        // Only regular files: no links, devices, or executable content extraction for comics.
        if (ArchiveEntry.filetype(entry) != 32768 || name.startsWith("__MACOSX/") ||
            (!epub && !isImage(name) && !name.endsWith("ComicInfo.xml", true))) {
          Archive.readDataSkip(archive); continue
        }
        require(ArchiveEntry.size(entry) <= MAX_ENTRY_BYTES) { "An archive entry exceeds 128 MB." }
        require(!target.exists()) { "Duplicate archive path: $name" }
        target.parentFile?.mkdirs()
        var entryBytes = 0L
        target.outputStream().use { output ->
          while (true) {
            buffer.clear()
            Archive.readData(archive, buffer)
            val count = buffer.position()
            if (count == 0) break
            entryBytes += count
            require(entryBytes <= MAX_ENTRY_BYTES) { "An archive entry exceeds 128 MB." }
            require(destination.usableSpace >= count + RESERVED_FREE_BYTES) {
              "Not enough free space to unpack this archive. Eldor keeps 256 MB free for your phone."
            }
            output.write(bytes, 0, count)
          }
        }
        files.add(name)
        if (files.size % 10 == 0) progress(files.size)
      }
      require(Archive.readHasEncryptedEntries(archive) <= 0) { "Password-protected archives are not supported." }
    } catch (error: Exception) {
      throw IllegalArgumentException(
        "This archive could not be unpacked (${error.message ?: "unreadable format"}). It may be damaged, encrypted, or part of a split archive. Extract it with an archive app and choose Import comic folder.",
        error,
      )
    } finally { Archive.free(archive) }
    return files.sortedWith(naturalOrder)
  }
  private fun extractZip(source: File, destination: File, epub: Boolean, progress: (Int) -> Unit): List<String> {
    val files = mutableListOf<String>()
    ZipFile(source).use { zip ->
      val entries = zip.entries()
      var visited = 0
      while (entries.hasMoreElements()) {
        val entry = entries.nextElement()
        require(++visited <= 20000) { "This archive contains too many entries (limit 20,000)." }
        val target = safeFile(destination, entry.name)
        if (entry.isDirectory || entry.name.startsWith("__MACOSX/") ||
          (!epub && !isImage(entry.name) && !entry.name.endsWith("ComicInfo.xml", true))) continue
        require(entry.size <= MAX_ENTRY_BYTES) { "An archive entry exceeds 128 MB." }
        require(!target.exists()) { "Duplicate archive path: ${entry.name}" }
        target.parentFile?.mkdirs()
        zip.getInputStream(entry).use { input ->
          target.outputStream().use { output ->
            val buffer = ByteArray(65536)
            var total = 0L
            while (true) {
              val count = input.read(buffer)
              if (count < 0) break
              total += count
              require(total <= MAX_ENTRY_BYTES) { "An archive entry exceeds 128 MB." }
              require(destination.usableSpace >= count + RESERVED_FREE_BYTES) { "Not enough free space to unpack this archive." }
              output.write(buffer, 0, count)
            }
            require(entry.size < 0 || total == entry.size) { "Incomplete ZIP entry: ${entry.name}" }
          }
        }
        files.add(entry.name)
        progress(files.size)
      }
    }
    return files.sortedWith(naturalOrder)
  }

}
