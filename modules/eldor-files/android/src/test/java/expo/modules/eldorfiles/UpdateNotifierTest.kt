package expo.modules.eldorfiles

import org.junit.Assert.*
import org.junit.Test

class UpdateNotifierTest {
  @Test fun comparesSemanticVersionsCorrectly() {
    assertTrue(UpdateNotifier.isNewerVersion("v0.7.0", "0.6.0"))
    assertTrue(UpdateNotifier.isNewerVersion("0.10.0", "0.9.9"))
    assertTrue(UpdateNotifier.isNewerVersion("1.0.0", "0.9.9"))
    assertFalse(UpdateNotifier.isNewerVersion("v0.6.0", "0.6.0"))
    assertFalse(UpdateNotifier.isNewerVersion("0.5.9", "0.6.0"))
    assertFalse(UpdateNotifier.isNewerVersion("", "0.6.0"))
  }
}
