package expo.modules.eldorfiles

import android.content.Context
import android.net.Uri
import android.graphics.BitmapFactory
import android.util.AtomicFile
import androidx.documentfile.provider.DocumentFile
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import java.util.UUID
import java.util.zip.ZipEntry
import java.util.zip.ZipOutputStream
import org.json.JSONArray
import org.json.JSONObject

class LocalFiles(private val context: Context) {
  private val root = File(context.filesDir, "eldor").apply { mkdirs() }
  private val books = File(root, "books").apply { mkdirs() }
  private val state = File(root, "state.json")

  @Synchronized fun readState(): String = if (state.exists() || File(state.path + ".bak").exists()) {
    AtomicFile(state).openRead().bufferedReader().use { JSONObject(it.readText()).toString() }
  } else "{}"

  @Synchronized fun writeState(json: String) {
    require(json.length < 8_000_000) { "Local preferences file is too large." }
    atomicWrite(state, JSONObject(json).toString())
  }

  fun writeLibraryBackup(libraryUri: String, json: String) {
    require(json.length < 8_000_000) { "Library backup is too large." }
    val normalized = JSONObject(json).toString()
    val library = DocumentFile.fromTreeUri(context, Uri.parse(libraryUri))
      ?: error("Cannot open Eldor Library.")
    require(library.isDirectory && library.canWrite()) {
      "Eldor needs write permission for Eldor Library."
    }
    val target = library.findFile(BACKUP_FILENAME)?.takeIf { it.isFile }
      ?: library.createFile("application/json", BACKUP_FILENAME)
      ?: error("Could not create the Eldor state backup file.")
    val stream = runCatching {
      context.contentResolver.openOutputStream(target.uri, "wt")
    }.getOrNull() ?: context.contentResolver.openOutputStream(target.uri, "w")
    requireNotNull(stream) { "Could not write the Eldor state backup." }
    stream.use { output ->
      output.write(normalized.toByteArray(Charsets.UTF_8))
      output.flush()
    }
  }

  fun readLibraryBackup(libraryUri: String): String? {
    val library = DocumentFile.fromTreeUri(context, Uri.parse(libraryUri)) ?: return null
    if (!library.isDirectory || !library.canRead()) return null
    val target = library.findFile(BACKUP_FILENAME)?.takeIf { it.isFile } ?: return null
    if (target.length() > 8_000_000) return null
    return context.contentResolver.openInputStream(target.uri)?.use { input ->
      JSONObject(input.bufferedReader(Charsets.UTF_8).readText()).toString()
    }
  }

  private fun directory(id: String): File {
    require(id.matches(Regex("[a-f0-9]{64}"))) { "Invalid book identifier." }
    return File(books, id)
  }
  private fun metadata(id: String): JSONObject = JSONObject(AtomicFile(File(directory(id), "metadata.json")).openRead().bufferedReader().use { it.readText() })
  private fun summary(item: JSONObject): JSONObject = JSONObject(item.toString()).apply {
    remove("pages")
    val cover = item.optString("coverPath")
    put("coverUri", if (cover.isNotBlank()) Uri.fromFile(File(directory(item.getString("id")), cover)).toString() else "")
  }
  @Synchronized fun list(): String {
    val result = JSONArray()
    books.listFiles()?.filter { it.isDirectory && it.name.matches(Regex("[a-f0-9]{64}")) }?.forEach { folder ->
      result.put(summary(metadata(folder.name)))
    }
    return result.toString()
  }
  @Synchronized fun remove(id: String) { check(directory(id).deleteRecursively()) { "Could not remove local copy." } }

  @Synchronized fun setReadingKind(id: String, kind: String) {
    require(kind in setOf("book", "comic", "manga")) { "Unsupported reading type." }
    val item = metadata(id)
    item.put("readingKind", kind)
    atomicWrite(File(directory(id), "metadata.json"), item.toString())
  }

  fun createLibraryFolder(parentUri: String): String {
    val parent = DocumentFile.fromTreeUri(context, Uri.parse(parentUri))
      ?: error("Cannot open the selected location.")
    require(parent.canWrite()) { "Eldor needs permission to create its library folder here." }
    val library = parent.findFile("Eldor Library")?.takeIf { it.isDirectory }
      ?: parent.createDirectory("Eldor Library")
      ?: error("Could not create the Eldor Library folder here.")
    return library.uri.toString()
  }

  fun copyIntoLibrary(libraryUri: String, sourceUri: String, filename: String): String {
    val library = DocumentFile.fromTreeUri(context, Uri.parse(libraryUri))
      ?: error("Cannot open Eldor Library. Choose it again to restore access.")
    require(library.isDirectory && library.canWrite()) { "Eldor needs permission to add files to Eldor Library." }
    return copyIntoDirectory(library, Uri.parse(sourceUri), filename)
  }

  fun copyFolderIntoLibrary(libraryUri: String, sourceUri: String): String {
    val library = DocumentFile.fromTreeUri(context, Uri.parse(libraryUri))
      ?: error("Cannot open Eldor Library. Choose it again to restore access.")
    val source = DocumentFile.fromTreeUri(context, Uri.parse(sourceUri))
      ?: error("Cannot open the selected folder.")
    require(library.isDirectory && library.canWrite()) { "Eldor needs permission to add files to Eldor Library." }
    require(source.isDirectory && source.canRead()) { "Eldor needs permission to read the selected folder." }
    require(library.uri != source.uri) { "Choose a folder outside Eldor Library." }
    val root = uniqueDirectory(
      library,
      source.name?.takeIf { it.isNotBlank() } ?: "Imported folder",
    )
    var copied = 0
    fun copyDirectory(from: DocumentFile, to: DocumentFile, depth: Int) {
      require(depth <= 20 && copied <= 10000) { "Folder is too large. Choose a smaller subfolder." }
      from.listFiles().forEach { entry ->
        if (entry.isDirectory) {
          if (entry.uri != library.uri) {
            val child = to.createDirectory(entry.name ?: "Folder")
              ?: error("Could not create a folder in Eldor Library.")
            copyDirectory(entry, child, depth + 1)
          }
        } else {
          val name = entry.name ?: return@forEach
          val extension = name.substringAfterLast('.', "").lowercase()
          if (extension in supportedExtensions) {
            copyIntoDirectory(to, entry.uri, name)
            copied++
          }
        }
      }
    }
    copyDirectory(source, root, 0)
    return root.uri.toString()
  }

  fun importComicFolder(uri: String, libraryUri: String, report: (String, Int) -> Unit, cancelled: () -> Boolean): String {
    val source = DocumentFile.fromTreeUri(context, Uri.parse(uri))
      ?: error("Cannot open this comic folder.")
    require(source.isDirectory && source.canRead()) { "Choose a readable folder of comic pages." }
    val archive = File.createTempFile("comic-folder-", ".cbz", context.cacheDir)
    val name = (source.name ?: "Comic").replace(Regex("[\\\\/:*?\"<>|]"), " ").removeSuffix(".cbr").removeSuffix(".cbz") + ".cbz"
    try {
      var visited = 0
      var pages = 0
      ZipOutputStream(archive.outputStream().buffered()).use { output ->
        fun pack(folder: DocumentFile, prefix: String, depth: Int) {
          require(depth <= 20) { "This comic folder is too deeply nested." }
          folder.listFiles().sortedWith { a, b -> ArchiveExtractor.naturalOrder.compare(a.name.orEmpty(), b.name.orEmpty()) }.forEach { entry ->
            check(!cancelled()) { "Import cancelled." }
            require(++visited <= 20000) { "This comic folder contains too many files." }
            val entryName = entry.name ?: return@forEach
            val path = prefix + entryName
            ArchiveExtractor.safeFile(File(context.cacheDir, "comic-path-check"), path)
            if (entryName.startsWith("." ) || entryName == "__MACOSX") return@forEach
            if (entry.isDirectory) pack(entry, "$path/", depth + 1)
            else if (ArchiveExtractor.isImage(entryName) || entryName.equals("ComicInfo.xml", true)) {
              require(entry.length() <= ArchiveExtractor.MAX_ENTRY_BYTES) { "A comic page exceeds 128 MB." }
              output.putNextEntry(ZipEntry(path).apply { time = 0L })
              context.contentResolver.openInputStream(entry.uri).use { input ->
                requireNotNull(input) { "Cannot read $entryName." }
                val buffer = ByteArray(65536)
                var total = 0L
                while (true) {
                  check(!cancelled()) { "Import cancelled." }
                  val count = input.read(buffer)
                  if (count < 0) break
                  total += count
                  require(total <= ArchiveExtractor.MAX_ENTRY_BYTES) { "A comic page exceeds 128 MB." }
                  require(archive.usableSpace >= count + ArchiveExtractor.RESERVED_FREE_BYTES) { "Not enough space to import this comic folder." }
                  output.write(buffer, 0, count)
                }
              }
              output.closeEntry()
              if (ArchiveExtractor.isImage(entryName)) { pages++; report("packing", pages) }
            }
          }
        }
        pack(source, "", 0)
      }
      require(pages > 0) { "This folder contains no supported comic pages." }
      val localUri = Uri.fromFile(archive).toString()
      val durableUri = if (libraryUri.isNotBlank()) copyIntoLibrary(libraryUri, localUri, name) else localUri
      return import(durableUri, name, report, cancelled)
    } finally { archive.delete() }
  }

  fun downloadMangaDexChapter(libraryUri: String, chapterId: String, title: String, chapter: String): String {
    require(chapterId.matches(Regex("[0-9a-f-]{36}"))) { "Invalid MangaDex chapter." }
    val library = DocumentFile.fromTreeUri(context, Uri.parse(libraryUri))
      ?: error("Cannot open Eldor Library. Choose it again to restore access.")
    require(library.isDirectory && library.canWrite()) { "Eldor needs permission to add downloads to Eldor Library." }
    val response = requestJson("https://api.mangadex.org/at-home/server/$chapterId")
    val baseUrl = response.getString("baseUrl")
    val chapterInfo = response.getJSONObject("chapter")
    val hash = chapterInfo.getString("hash")
    val pages = chapterInfo.getJSONArray("data")
    require(pages.length() in 1..1000) { "This MangaDex chapter has an unsupported page count." }
    val safeTitle = title.replace(Regex("[\\\\/:*?\"<>|]"), " ").replace(Regex("\\s+"), " ").trim().take(100)
    val fileName = "$safeTitle — Chapter $chapter.cbz"
    val target = library.createFile("application/vnd.comicbook+zip", uniqueFileName(library, fileName))
      ?: error("Could not create the chapter file in Eldor Library.")
    try {
      context.contentResolver.openOutputStream(target.uri, "w").use { output ->
        requireNotNull(output) { "Could not write to Eldor Library." }
        ZipOutputStream(output.buffered()).use { archive ->
          archive.putNextEntry(ZipEntry("ComicInfo.xml"))
          archive.write("<ComicInfo><Title>${xmlEscape(title)}</Title><Number>${xmlEscape(chapter)}</Number><Manga>Yes</Manga></ComicInfo>".toByteArray())
          archive.closeEntry()
          for (index in 0 until pages.length()) {
            val page = pages.getString(index)
            val extension = page.substringAfterLast('.', "jpg").lowercase().takeIf { it in setOf("jpg", "jpeg", "png", "webp") } ?: "jpg"
            archive.putNextEntry(ZipEntry("${(index + 1).toString().padStart(4, '0')}.$extension"))
            openUrl("$baseUrl/data/$hash/${Uri.encode(page)}").use { input -> input.copyTo(archive, 65536) }
            archive.closeEntry()
          }
        }
      }
    } catch (error: Throwable) {
      target.delete()
      throw error
    }
    return target.uri.toString()
  }

  fun audioSource(id: String): String {
    val item = metadata(id)
    require(item.getString("format") == "audio") { "This item is not an audiobook." }
    val file = File(directory(id), item.getString("original"))
    require(file.isFile) { "This audiobook file is missing. Import it again." }
    return Uri.fromFile(file).toString()
  }

  private fun copyIntoDirectory(directory: DocumentFile, sourceUri: Uri, filename: String): String {
    val extension = filename.substringAfterLast('.', "").lowercase()
    require(extension in supportedExtensions) {
      "This file type cannot be added to Eldor Library."
    }
    var candidate = filename
    var copy = 2
    while (directory.findFile(candidate) != null) {
      val stem = filename.substringBeforeLast('.', filename)
      val suffix = filename.substringAfterLast('.', "")
      candidate = "$stem ($copy)" + if (suffix.isBlank()) "" else ".$suffix"
      copy++
    }
    val mime = context.contentResolver.getType(sourceUri) ?: "application/octet-stream"
    val target = directory.createFile(mime, candidate)
      ?: error("Could not add this file to Eldor Library.")
    try {
      context.contentResolver.openInputStream(sourceUri).use { input ->
        requireNotNull(input) { "Cannot read this file. Choose it again." }
        context.contentResolver.openOutputStream(target.uri, "w").use { output ->
          requireNotNull(output) { "Could not write to Eldor Library." }
          val buffer = ByteArray(65536)
          while (true) {
            val count = input.read(buffer)
            if (count < 0) break
            output.write(buffer, 0, count)
          }
        }
      }
    } catch (error: Throwable) {
      target.delete()
      throw error
    }
    return target.uri.toString()
  }

  private fun uniqueDirectory(parent: DocumentFile, name: String): DocumentFile {
    var candidate = name
    var copy = 2
    while (parent.findFile(candidate) != null) {
      candidate = "$name ($copy)"
      copy++
    }
    return parent.createDirectory(candidate)
      ?: error("Could not create a folder in Eldor Library.")
  }

  fun import(uri: String, filename: String, report: (String, Int) -> Unit, cancelled: () -> Boolean): String {
    val extension = filename.substringAfterLast('.', "").lowercase()
    require(extension in supportedExtensions) { "Unsupported format. Choose CBZ, CBR, an image ZIP, PDF, EPUB, text, images, or audio." }
    val staging = File(root, "import-${UUID.randomUUID()}").apply { mkdirs() }
    try {
      report("copying", 0)
      val original = File(staging, "original.$extension")
      val digest = MessageDigest.getInstance("SHA-256")
      var bytes = 0L
      context.contentResolver.openInputStream(Uri.parse(uri)).use { input ->
        requireNotNull(input) { "Cannot read this file. Choose it again from the file picker." }
        original.outputStream().use { output ->
          val buffer = ByteArray(65536)
          while (true) {
            check(!cancelled()) { "Import cancelled." }
            val count = input.read(buffer)
            if (count < 0) break
            bytes += count
            require(staging.usableSpace >= count + ArchiveExtractor.RESERVED_FREE_BYTES) {
              "Not enough free space to import this file. Eldor keeps 256 MB free for your phone."
            }
            digest.update(buffer, 0, count); output.write(buffer, 0, count)
          }
        }
      }
      require(bytes > 0) { "This file is empty." }
      val id = digest.digest().joinToString("") { "%02x".format(it) }
      val target = directory(id)
      if (target.exists()) return JSONObject().put("duplicate", true).put("item", summary(metadata(id))).toString()
      val item = JSONObject().put("id", id).put("title", filename.substringBeforeLast('.'))
        .put("filename", filename).put("format", if (extension == "zip") "cbz" else if (extension in setOf("txt", "md")) "text" else if (extension in audioExtensions) "audio" else if (ArchiveExtractor.isImage(filename)) "images" else extension)
        .put("author", "").put("description", "").put("bytes", bytes).put("createdAt", System.currentTimeMillis())
        .put("original", original.name)
      val format = item.getString("format")
      item.put("readingKind", if (format in setOf("pdf", "epub", "text", "audio")) "book" else "comic")
      report("extracting", 0)
      val pages = when (format) {
        "cbz", "cbr", "epub" -> {
          val content = File(staging, "pages")
          val files = ArchiveExtractor.extract(original, content, format == "epub") {
            check(!cancelled()) { "Import cancelled." }; report("extracting", it)
          }
          if (format == "epub") {
            try {
              BookMetadata.epub(content, item)
            } catch (error: Exception) {
              throw IllegalArgumentException(
                "This EPUB could not be read. ${error.message ?: "It may be incomplete, protected, or malformed."}",
              )
            }
          } else {
            val images = files.filter { ArchiveExtractor.isImage(it) }
            require(images.isNotEmpty()) { "This archive contains no supported comic pages." }
            BookMetadata.comic(content, files, item)
            item.put("coverPath", "pages/" + images.first())
            JSONArray(images.map { JSONObject().put("path", it).put("title", it.substringAfterLast('/')) })
          }
        }
        "pdf" -> {
          val count = PdfPages.count(original)
          require(count > 0) { "This PDF has no pages." }
          val cover = PdfPages.render(original, 0, File(staging, "cover"), 420)
          item.put("coverPath", cover.relativeTo(staging).path)
          val textPages = PdfText.extract(context, original, File(staging, "pages"))
          JSONArray((0 until count).map { index ->
            JSONObject().put("title", "Page ${index + 1}").apply {
              textPages.getOrNull(index)?.let { put("textPath", it) }
            }
          })
        }
        "text" -> {
          require(bytes <= 16 * 1024 * 1024) { "Text files must be smaller than 16 MB." }
          val text = original.readText()
          val content = File(staging, "pages").apply { mkdirs() }
          val parts = text.chunked(5000)
          JSONArray(parts.mapIndexed { index, part ->
            val page = File(content, "$index.txt"); page.writeText(part)
            JSONObject().put("path", page.name).put("title", "Chapter ${index + 1}")
          })
        }
        "audio" -> {
          item.put("coverPath", "")
          JSONArray().put(JSONObject().put("title", "Track 1"))
        }
        else -> {
          val options = BitmapFactory.Options().apply { inJustDecodeBounds = true }
          BitmapFactory.decodeFile(original.path, options)
          require(options.outWidth > 0) { "This image could not be decoded." }
          item.put("coverPath", original.name)
          JSONArray().put(JSONObject().put("title", filename))
        }
      }
      check(!cancelled()) { "Import cancelled." }
      item.put("pageCount", pages.length()).put("pages", pages)
      atomicWrite(File(staging, "metadata.json"), item.toString())
      synchronized(this) { check(staging.renameTo(target)) { "Could not finish saving this book." } }
      report("ready", pages.length())
      return JSONObject().put("duplicate", false).put("item", summary(item)).toString()
    } finally { if (staging.exists()) staging.deleteRecursively() }
  }

  fun sections(id: String): String {
    val item = metadata(id)
    val pages = item.getJSONArray("pages")
    return JSONArray((0 until pages.length()).map { index ->
      JSONObject().put("index", index).put("title", if (item.getString("format") == "pdf") "Page ${index + 1}" else pages.getJSONObject(index).getString("title"))
    }).toString()
  }
  fun section(id: String, index: Int): String {
    val item = metadata(id); val folder = directory(id)
    val pages = item.getJSONArray("pages")
    require(index in 0 until pages.length()) { "Page is outside this book." }
    val format = item.getString("format")
    val original = File(folder, item.getString("original"))
    val textPath = pages.getJSONObject(index).optString("textPath")
    val file = when {
      textPath.isNotBlank() -> ArchiveExtractor.safeFile(File(folder, "pages"), textPath)
      format == "pdf" -> PdfPages.render(original, index, File(context.cacheDir, "eldor/$id"))
      format == "images" -> original
      else -> ArchiveExtractor.safeFile(File(folder, "pages"), pages.getJSONObject(index).getString("path"))
    }
    require(file.isFile) { "This page is missing. Remove the local copy and import the original again." }
    val title = if (format == "pdf") "Page ${index + 1}" else pages.getJSONObject(index).getString("title")
    val result = JSONObject().put("uri", Uri.fromFile(file).toString()).put("title", title)
      .put("kind", if (format == "epub") "html" else if (format == "text" || textPath.isNotBlank()) "text" else "image")
    if (format == "text" || textPath.isNotBlank()) result.put("text", file.readText())
    if (format == "epub") result.put("rootUri", Uri.fromFile(File(folder, "pages")).toString() + "/")
    return result.toString()
  }

  fun pageImage(id: String, index: Int, preset: String): String {
    val item = metadata(id); val folder = directory(id)
    val pages = item.getJSONArray("pages"); val format = item.getString("format")
    require(format in setOf("pdf", "cbz", "cbr", "images")) { "Original pages are unavailable for this format." }
    require(index in 0 until pages.length()) { "Page is outside this book." }
    require(preset in setOf("original", "clarity", "ink")) { "Unknown page appearance." }
    val cache = File(context.cacheDir, "eldor/$id")
    val original = File(folder, item.getString("original"))
    val source = when (format) {
      "pdf" -> PdfPages.render(original, index, cache, 2200)
      "images" -> original
      else -> ArchiveExtractor.safeFile(File(folder, "pages"), pages.getJSONObject(index).getString("path"))
    }
    require(source.isFile) { "This page is missing. Import the original again." }
    val image = PageEnhancer.process(source, index, preset, cache)
    return JSONObject().put("uri", Uri.fromFile(image).toString()).put("title", "Page ${index + 1}").put("kind", "image").toString()
  }

  private fun atomicWrite(file: File, text: String) {
    file.parentFile?.mkdirs()
    val atomic = AtomicFile(file)
    val stream = atomic.startWrite()
    try { stream.write(text.toByteArray(Charsets.UTF_8)); atomic.finishWrite(stream) }
    catch (error: Throwable) { atomic.failWrite(stream); throw error }
  }

  private fun uniqueFileName(parent: DocumentFile, name: String): String {
    var candidate = name
    var copy = 2
    while (parent.findFile(candidate) != null) {
      val stem = name.substringBeforeLast('.', name)
      val extension = name.substringAfterLast('.', "")
      candidate = "$stem ($copy)" + if (extension.isBlank()) "" else ".$extension"
      copy++
    }
    return candidate
  }

  private fun requestJson(url: String): JSONObject = JSONObject(openUrl(url).bufferedReader().use { it.readText() })

  private fun openUrl(url: String) = (URL(url).openConnection() as HttpURLConnection).run {
    connectTimeout = 15_000
    readTimeout = 30_000
    setRequestProperty("User-Agent", "Eldor/0.3 (local reader)")
    check(responseCode in 200..299) { "MangaDex could not complete this download (HTTP $responseCode)." }
    inputStream
  }

  private fun xmlEscape(value: String) = value.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")

  private companion object {
    const val BACKUP_FILENAME = "eldor-state.json"
    val audioExtensions = setOf("mp3", "m4a", "m4b", "aac", "ogg", "opus", "wav", "flac")
    val supportedExtensions = setOf("cbz", "cbr", "zip", "pdf", "epub", "txt", "md", "jpg", "jpeg", "png", "webp") + audioExtensions
  }
}
