package expo.modules.eldorfiles

import org.junit.Assert.*
import org.junit.Test

class PageToneTest {
  @Test fun transparentPixelsBecomePaper() {
    assertEquals(-1, PageTone.adjust(0x00000000, false))
    assertEquals(-1, PageTone.adjust(0x00000000, true))
  }
  @Test fun inkProducesEqualChannelsWithMoreContrast() {
    val result = PageTone.adjust(0xff406080.toInt(), true)
    assertEquals((result ushr 16) and 255, (result ushr 8) and 255)
    assertEquals((result ushr 8) and 255, result and 255)
    assertTrue((result and 255) < 96)
    assertEquals(255, (result ushr 24) and 255)
  }
  @Test fun clarityPreservesColorAndWhiteBlackEndpoints() {
    assertEquals(-1, PageTone.adjust(-1, false))
    assertEquals(0xff000000.toInt(), PageTone.adjust(0xff000000.toInt(), false))
    val result = PageTone.adjust(0xffb06030.toInt(), false)
    assertTrue(((result ushr 16) and 255) > (result and 255))
  }
}
