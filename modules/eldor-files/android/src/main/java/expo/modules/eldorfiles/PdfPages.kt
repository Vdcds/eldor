package expo.modules.eldorfiles

import android.graphics.Bitmap
import android.graphics.Color
import android.graphics.pdf.PdfRenderer
import android.os.ParcelFileDescriptor
import java.io.File
import kotlin.math.sqrt

object PdfPages {
  fun count(file: File): Int = ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_ONLY).use { descriptor ->
    PdfRenderer(descriptor).use { it.pageCount }
  }

  @Synchronized fun render(source: File, index: Int, directory: File, width: Int = 1400): File {
    directory.mkdirs()
    val target = File(directory, "page-$index-$width.jpg")
    if (target.isFile) return target
    ParcelFileDescriptor.open(source, ParcelFileDescriptor.MODE_READ_ONLY).use { descriptor ->
      PdfRenderer(descriptor).use { renderer ->
        require(index in 0 until renderer.pageCount) { "Page is outside this PDF." }
        renderer.openPage(index).use { page ->
          val ratio = page.height.toDouble() / page.width
          val renderWidth = minOf(width.toDouble(), 6000.0 / ratio, sqrt(6_000_000.0 / ratio)).toInt().coerceAtLeast(1)
          val height = (renderWidth * ratio).toInt().coerceAtLeast(1)
          val bitmap = Bitmap.createBitmap(renderWidth, height, Bitmap.Config.ARGB_8888)
          try {
            bitmap.eraseColor(Color.WHITE)
            page.render(bitmap, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
            val temporary = File(directory, target.name + ".tmp")
            temporary.outputStream().use { bitmap.compress(Bitmap.CompressFormat.JPEG, 90, it) }
            check(temporary.renameTo(target)) { "Could not save rendered page." }
          } finally { bitmap.recycle() }
        }
      }
    }
    // Bound the decoded page cache; the source PDF remains intact.
    directory.listFiles()?.filter { it.name.startsWith("page-") && it != target }
      ?.sortedByDescending { it.lastModified() }?.drop(5)?.forEach { it.delete() }
    return target
  }
}
