# PDFBox Android optionally references JP2Decoder for JPEG2000 streams.
-dontwarn com.gemalto.jp2.JP2Decoder

# Keep Android JobService used for periodic update checks.
-keep class expo.modules.eldorfiles.UpdateCheckJobService { *; }

# Keep JNI bridge and callback methods invoked from libeldor_unrar.so.
-keep class expo.modules.eldorfiles.UnrarNative { *; }
-keep interface expo.modules.eldorfiles.RarEntrySink { *; }
-keep class * implements expo.modules.eldorfiles.RarEntrySink { *; }
