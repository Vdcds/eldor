package expo.modules.eldorfiles

import android.content.Context
import com.tom_roush.pdfbox.android.PDFBoxResourceLoader
import com.tom_roush.pdfbox.pdmodel.PDDocument
import com.tom_roush.pdfbox.text.PDFTextStripper
import java.io.File

object PdfText {
  private const val MAX_TOTAL_TEXT_BYTES = 24 * 1024 * 1024
  private const val MAX_PAGE_TEXT_BYTES = 512 * 1024
  @Volatile private var initialized = false

  private fun initialize(context: Context) {
    if (initialized) return
    synchronized(this) {
      if (!initialized) {
        PDFBoxResourceLoader.init(context.applicationContext)
        initialized = true
      }
    }
  }

  /**
   * Writes extractable source text into Eldor's private copy. Returning an empty
   * entry leaves that PDF page in its original rendered form (for scans, forms,
   * and layouts where reflow would lose the reading experience).
   */
  fun extract(context: Context, source: File, destination: File): List<String?> {
    return runCatching {
      initialize(context)
      destination.mkdirs()
      PDDocument.load(source).use { document ->
        var total = 0
        (0 until document.numberOfPages).map { index ->
          if (total >= MAX_TOTAL_TEXT_BYTES) return@map null
          val stripper = PDFTextStripper().apply {
            startPage = index + 1
            endPage = index + 1
            sortByPosition = true
            paragraphStart = "\n\n"
            paragraphEnd = "\n\n"
          }
          val text = stripper.getText(document)
            .replace("\u0000", "")
            .replace(Regex("[\\t ]+\\n"), "\n")
            .trim()
          val bytes = text.toByteArray(Charsets.UTF_8)
          if (text.length < 40 || bytes.size > MAX_PAGE_TEXT_BYTES || total + bytes.size > MAX_TOTAL_TEXT_BYTES) {
            null
          } else {
            total += bytes.size
            val path = String.format("%04d.txt", index + 1)
            File(destination, path).writeText(text)
            path
          }
        }
      }
    }.getOrElse { emptyList() }
  }
}
