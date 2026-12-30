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

  @Test fun inspectZipAndExtractSinglePageOnDemandWorks() {
    val root = Files.createTempDirectory("eldor-test").toFile()
    try {
      val source = File(root, "worlds-finest.cbz")
      zip(source, listOf("010.jpg", "002.jpg", "ComicInfo.xml", "readme.txt"))
      val inspected = ArchiveExtractor.inspectZip(source)
      assertEquals(listOf("002.jpg", "010.jpg"), inspected.images)
      assertEquals("ComicInfo.xml", inspected.comicInfoEntry)
      val cache = File(root, "cache")
      val extracted = ArchiveExtractor.extractZipEntry(source, "010.jpg", cache)
      assertTrue(extracted.isFile)
      assertEquals("page data", extracted.readText())
      assertFalse(File(cache, "002.jpg").exists())
    } finally { root.deleteRecursively() }
  }

  @Test fun detectsSevenZipAndTarSignatures() {
    val root = Files.createTempDirectory("eldor-test").toFile()
    try {
      val sevenZip = File(root, "comic.cb7").apply {
        writeBytes(byteArrayOf(0x37, 0x7a, 0xbc.toByte(), 0xaf.toByte(), 0x27, 0x1c, 0x00, 0x04))
      }
      assertTrue(ArchiveExtractor.isSupportedArchiveSignature(sevenZip))
      val tar = File(root, "comic.cbt").apply {
        val buf = ByteArray(512)
        "ustar".toByteArray().copyInto(buf, 257)
        writeBytes(buf)
      }
      assertTrue(ArchiveExtractor.isSupportedArchiveSignature(tar))
    } finally { root.deleteRecursively() }
  }

  @Test fun detectsRar4Rar5AndNormalizesWindowsPaths() {
    val root = Files.createTempDirectory("eldor-test").toFile()
    try {
      val rar4 = File(root, "comic-v4.cbr").apply {
        writeBytes(byteArrayOf(0x52, 0x61, 0x72, 0x21, 0x1a, 0x07, 0x00))
      }
      val rar5 = File(root, "comic-v5.cbr").apply {
        writeBytes(byteArrayOf(0x52, 0x61, 0x72, 0x21, 0x1a, 0x07, 0x01, 0x00))
      }
      assertTrue(ArchiveExtractor.isRarArchive(rar4))
      assertTrue(ArchiveExtractor.isRarArchive(rar5))
      assertTrue(ArchiveExtractor.isSupportedArchiveSignature(rar5))
      assertEquals("Volume 01/001.jpg", ArchiveExtractor.normalizeEntryName("Volume 01\\001.jpg"))
      assertEquals("001.jpg", ArchiveExtractor.normalizeEntryName("./001.jpg"))
    } finally { root.deleteRecursively() }
  }
}
