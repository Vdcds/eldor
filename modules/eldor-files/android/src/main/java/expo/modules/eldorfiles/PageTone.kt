package expo.modules.eldorfiles

/** Deterministic color adjustment; alpha is composited onto paper first. */
object PageTone {
  fun adjust(pixel: Int, ink: Boolean): Int {
    val alpha = (pixel ushr 24) and 255
    fun channel(shift: Int): Int = (((pixel ushr shift) and 255) * alpha + 255 * (255 - alpha)) / 255
    val red = channel(16); val green = channel(8); val blue = channel(0)
    fun contrast(value: Int, amount: Double): Int = ((value - 128) * amount + 128).toInt().coerceIn(0, 255)
    if (ink) {
      val gray = contrast((red * 299 + green * 587 + blue * 114) / 1000, 1.22)
      return (255 shl 24) or (gray shl 16) or (gray shl 8) or gray
    }
    return (255 shl 24) or (contrast(red, 1.08) shl 16) or (contrast(green, 1.08) shl 8) or contrast(blue, 1.08)
  }
}
