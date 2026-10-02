package expo.modules.eldorfiles

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import java.io.File
import kotlin.math.sqrt
import kotlin.math.max

object PageEnhancer {
  @Synchronized fun process(source: File, index: Int, preset: String, directory: File): File {
    require(preset in setOf("original", "clarity", "ink")) { "Unknown page appearance." }
    if (preset == "original") return source
    directory.mkdirs()
    val target = File(directory, "enhanced-$index-$preset-${source.length()}-${source.lastModified()}.png")
    if (target.isFile) return target
    val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
    BitmapFactory.decodeFile(source.path, bounds)
    require(bounds.outWidth > 0 && bounds.outHeight > 0) { "Cannot decode this page." }
    var sample = 1
    while (bounds.outWidth / sample > 4800 || bounds.outHeight / sample > 4800 ||
      bounds.outWidth.toLong() * bounds.outHeight / sample / sample > 6_000_000) sample *= 2
    val decoded = BitmapFactory.decodeFile(source.path, BitmapFactory.Options().apply { inSampleSize = sample; inPreferredConfig = Bitmap.Config.ARGB_8888 })
      ?: error("Cannot open this page. Try Original appearance.")
    val factor = minOf(1.0, 2400.0 / max(decoded.width, decoded.height), sqrt(3_000_000.0 / decoded.width / decoded.height))
    val bitmap = if (factor < 1) {
      try { Bitmap.createScaledBitmap(decoded, (decoded.width * factor).toInt().coerceAtLeast(1), (decoded.height * factor).toInt().coerceAtLeast(1), true) }
      finally { decoded.recycle() }
    } else decoded
    try {
      val width = bitmap.width; val height = bitmap.height
      val pixels = IntArray(width * height)
      bitmap.getPixels(pixels, 0, width, 0, 0, width, height)
      val toned = IntArray(pixels.size) { PageTone.adjust(pixels[it], preset == "ink") }
      if (preset == "clarity") {
        // Mild unsharp mask. Read from the source array so edges stay consistent.
        for (y in 1 until height - 1) for (x in 1 until width - 1) {
          val pos = y * width + x
          var value = 255 shl 24
          for (shift in 16 downTo 0 step 8) {
            val center = (toned[pos] ushr shift) and 255
            val neighbors = ((toned[pos - 1] ushr shift) and 255) + ((toned[pos + 1] ushr shift) and 255) + ((toned[pos - width] ushr shift) and 255) + ((toned[pos + width] ushr shift) and 255)
            val sharpened = (center + 0.25 * (4 * center - neighbors)).toInt().coerceIn(0, 255)
            value = value or (sharpened shl shift)
          }
          pixels[pos] = value
        }
        for (x in 0 until width) { pixels[x] = toned[x]; pixels[(height - 1) * width + x] = toned[(height - 1) * width + x] }
        for (y in 0 until height) { pixels[y * width] = toned[y * width]; pixels[y * width + width - 1] = toned[y * width + width - 1] }
      } else toned.copyInto(pixels)
      val output = Bitmap.createBitmap(pixels, width, height, Bitmap.Config.ARGB_8888)
      try {
        val temporary = File(directory, target.name + ".tmp")
        temporary.outputStream().use { check(output.compress(Bitmap.CompressFormat.PNG, 100, it)) }
        check(temporary.renameTo(target)) { "Could not save page appearance. Try Original." }
      } finally { output.recycle() }
    } finally { bitmap.recycle() }
    directory.listFiles()?.filter { it.name.startsWith("enhanced-") && it != target }
      ?.sortedByDescending { it.lastModified() }?.drop(3)?.forEach { it.delete() }
    return target
  }
}
