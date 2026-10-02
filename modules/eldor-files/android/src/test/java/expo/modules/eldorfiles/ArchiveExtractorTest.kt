package expo.modules.eldorfiles

import java.io.File
import java.nio.file.Files
import java.util.zip.ZipEntry
import java.util.zip.ZipOutputStream
import org.junit.Assert.*
import org.junit.Test

class ArchiveExtractorTest {
  private fun zip(file: File, names: List<String>) {
    ZipOutputStream(file.outputStream()).use { output ->
      names.forEach { name ->
        output.putNextEntry(ZipEntry(name))
        output.write("page data".toByteArray())
        output.closeEntry()
      }
    }
  }

  @Test fun zipNamedCbrUsesZipDecoderAndNaturalOrder() {
    val root = Files.createTempDirectory("eldor-test").toFile()
    try {
      val source = File(root, "comic.cbr")
      zip(source, listOf("pages/10.jpg", "pages/2.jpg", "ComicInfo.xml", "notes.txt"))
      val output = File(root, "pages")
      assertEquals(listOf("ComicInfo.xml", "pages/2.jpg", "pages/10.jpg"), ArchiveExtractor.extract(source, output, false) {})
      assertEquals("page data", File(output, "pages/2.jpg").readText())
      assertFalse(File(output, "notes.txt").exists())
    } finally { root.deleteRecursively() }
  }

  @Test fun zipCannotEscapeDestination() {
    val root = Files.createTempDirectory("eldor-test").toFile()
    try {
      val source = File(root, "comic.cbz")
      zip(source, listOf("../escaped.jpg"))
      assertThrows(IllegalArgumentException::class.java) { ArchiveExtractor.extract(source, File(root, "pages"), false) {} }
      assertFalse(File(root, "escaped.jpg").exists())
    } finally { root.deleteRecursively() }
  }

  @Test fun extractedOrInvalidFileExplainsFolderImport() {
    val root = Files.createTempDirectory("eldor-test").toFile()
    try {
      val source = File(root, "comic.cbr").apply { writeText("not an archive") }
      val error = assertThrows(IllegalArgumentException::class.java) { ArchiveExtractor.extract(source, File(root, "pages"), false) {} }
      assertTrue(error.message!!.contains("Import comic folder"))
    } finally { root.deleteRecursively() }
  }
}
