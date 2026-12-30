# PDFBox Android optionally references JP2Decoder for JPEG2000 streams.
-dontwarn com.gemalto.jp2.JP2Decoder

# Keep Android JobService used for periodic update checks.
-keep class expo.modules.eldorfiles.UpdateCheckJobService { *; }
