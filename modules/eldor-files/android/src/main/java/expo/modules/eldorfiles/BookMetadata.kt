package expo.modules.eldorfiles

import java.io.File
import javax.xml.parsers.DocumentBuilderFactory
import org.json.JSONArray
import org.json.JSONObject
import org.w3c.dom.Element

object BookMetadata {
  private fun xml(file: File): org.w3c.dom.Document {
    require(file.length() <= 4 * 1024 * 1024) { "Book metadata is too large." }
    val factory = DocumentBuilderFactory.newInstance()
    factory.isNamespaceAware = true
    factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true)
    factory.setFeature("http://xml.org/sax/features/external-general-entities", false)
    factory.setFeature("http://xml.org/sax/features/external-parameter-entities", false)
    return factory.newDocumentBuilder().parse(file)
  }
  private fun org.w3c.dom.Document.first(tag: String) = getElementsByTagNameNS("*", tag).item(0)?.textContent?.trim().orEmpty()

  fun comic(root: File, files: List<String>, item: JSONObject) {
    val info = files.firstOrNull { it.endsWith("ComicInfo.xml", true) } ?: return
    runCatching {
      val document = xml(ArchiveExtractor.safeFile(root, info))
      document.first("Title").takeIf { it.isNotBlank() }?.let { item.put("title", it) }
      item.put("author", document.first("Writer"))
      item.put("description", document.first("Summary"))
      if (document.first("Manga").equals("yes", true)) item.put("readingKind", "manga")
    }
  }

  fun epub(root: File, item: JSONObject): JSONArray {
    val container = xml(File(root, "META-INF/container.xml"))
    val rootfile = container.getElementsByTagNameNS("*", "rootfile").item(0) as? Element
      ?: error("EPUB has no package document.")
    val opf = ArchiveExtractor.safeFile(root, rootfile.getAttribute("full-path"))
    val document = xml(opf)
    document.first("title").takeIf { it.isNotBlank() }?.let { item.put("title", it) }
    item.put("author", document.first("creator"))
    item.put("description", document.first("description"))
    val manifest = mutableMapOf<String, Element>()
    val nodes = document.getElementsByTagNameNS("*", "item")
    for (i in 0 until nodes.length) {
      val node = nodes.item(i) as Element
      manifest[node.getAttribute("id")] = node
    }
    val pages = JSONArray()
    val spine = document.getElementsByTagNameNS("*", "itemref")
    for (i in 0 until spine.length) {
      val id = (spine.item(i) as Element).getAttribute("idref")
      val node = manifest[id] ?: continue
      val href = android.net.Uri.decode(node.getAttribute("href").substringBefore('#'))
      val path = File(opf.parentFile, href).canonicalFile
      // Some EPUBs retain optional or stale spine entries. Keep the readable
      // chapters instead of rejecting the entire book for one bad reference.
      if (!path.path.startsWith(root.canonicalPath + File.separator) || !path.isFile) continue
      val fallback = "Chapter ${pages.length() + 1}"
      sanitizeChapter(path)
      pages.put(JSONObject().put("path", path.relativeTo(root).path).put("title", chapterTitle(path, fallback)))
    }
    require(pages.length() > 0) { "EPUB has no readable chapters." }
    manifest.values.firstOrNull { it.getAttribute("properties").contains("cover-image") }?.let {
      val cover = File(opf.parentFile, android.net.Uri.decode(it.getAttribute("href"))).canonicalFile
      if (cover.path.startsWith(root.canonicalPath + File.separator) && cover.isFile) item.put("coverPath", "pages/" + cover.relativeTo(root).path)
    }
    return pages
  }

  private fun chapterTitle(file: File, fallback: String): String {
    return runCatching {
      val source = file.readText().take(256 * 1024)
      val heading = Regex("(?is)<(?:title|h1)[^>]*>(.*?)</(?:title|h1)>").find(source)?.groupValues?.getOrNull(1)
        ?.replace(Regex("(?is)<[^>]+>"), "")?.replace(Regex("\\s+"), " ")?.trim().orEmpty()
      heading.takeIf { it.isNotBlank() } ?: fallback
    }.getOrDefault(fallback)
  }

  // EPUB files are copied into Eldor's private storage, never changed at their
  // original location. Removing active content lets the reader safely enable
  // its own local typography stylesheet for a consistent reflow experience.
  private fun sanitizeChapter(file: File) {
    if (!file.extension.equals("html", true) && !file.extension.equals("xhtml", true) && !file.extension.equals("htm", true)) return
    runCatching {
      require(file.length() <= 4 * 1024 * 1024) { "EPUB chapter is too large." }
      val source = file.readText()
      val safe = source
        .replace(Regex("(?is)<script\\b[^>]*>.*?</script>"), "")
        .replace(Regex("(?i)\\s+on[a-z]+\\s*=\\s*(?:\\\"[^\\\"]*\\\"|'[^']*'|[^\\s>]+)"), "")
        .replace(Regex("(?i)(href|src)\\s*=\\s*(\\\"|')javascript:[^\\\"']*\\2"), "${'$'}1=\"\"")
      if (safe != source) file.writeText(safe)
    }
  }
}
