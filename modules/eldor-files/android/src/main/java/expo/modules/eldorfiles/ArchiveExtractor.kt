package expo.modules.eldorfiles

import java.io.File
import java.nio.ByteBuffer
import java.util.zip.ZipFile
import me.zhanghai.android.libarchive.Archive
import me.zhanghai.android.libarchive.ArchiveEntry

object ArchiveExtractor {
  const val RESERVED_FREE_BYTES = 256L * 1024 * 1024
  const val MAX_ENTRY_BYTES = 128L * 1024 * 1024
  private val imageExtensions = setOf("jpg", "jpeg", "png", "webp", "gif", "bmp", "avif")
  fun isImage(name: String) = name.substringAfterLast('.', "").lowercase() in imageExtensions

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

  fun extract(source: File, destination: File, epub: Boolean, progress: (Int) -> Unit): List<String> {
    destination.mkdirs()
    // Dispatch by bytes, never by .cbr/.cbz: many comics are renamed ZIP files.
    val signature = source.inputStream().use { input -> ByteArray(4).also { input.read(it) } }
    if (signature[0] == 0x50.toByte() && signature[1] == 0x4b.toByte()) {
      return extractZip(source, destination, epub, progress)
    }
    require(signature[0] == 0x52.toByte() && signature[1] == 0x61.toByte() &&
      signature[2] == 0x72.toByte() && signature[3] == 0x21.toByte()) {
      "This file is not a ZIP or RAR comic archive. If it is already extracted, choose Import comic folder."
    }
    val archive = Archive.readNew()
    val files = mutableListOf<String>()
    var entries = 0
    try {
      Archive.readSupportFilterAll(archive)
      Archive.readSupportFormatZip(archive)
      Archive.readSupportFormatRar(archive)
      Archive.readSupportFormatRar5(archive)
      Archive.readOpenFileName(archive, source.path.toByteArray(Charsets.UTF_8), 65536)
      val bytes = ByteArray(65536)
      val buffer = ByteBuffer.wrap(bytes)
      while (true) {
        val entry = Archive.readNextHeader(archive)
        if (entry == 0L) break
        require(++entries <= 20000) { "This archive contains too many entries (limit 20,000)." }
        val name = ArchiveEntry.pathnameUtf8(entry)
          ?: ArchiveEntry.pathname(entry)?.let { String(it, Charsets.UTF_8) }
          ?: error("Archive entry has no path.")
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
      throw IllegalArgumentException("This RAR could not be unpacked. It may be damaged, encrypted, or part of a split archive. Extract it with an archive app and choose Import comic folder.", error)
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
