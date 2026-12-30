package expo.modules.eldorfiles

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import androidx.work.Constraints
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.Worker
import androidx.work.WorkerParameters
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.TimeUnit
import org.json.JSONObject

object UpdateNotifier {
  private const val CHANNEL_ID = "eldor_updates"
  private const val PREFS_NAME = "eldor_updates_prefs"
  private const val KEY_LAST_NOTIFIED = "last_notified_version"
  private const val WORK_NAME = "eldor_periodic_update_check"
  private const val NOTIFICATION_ID = 7198
  const val RELEASES_API = "https://api.github.com/repos/Vdcds/eldor/releases/latest"

  fun parseVersion(raw: String): List<Int> {
    val cleaned = raw.trim().removePrefix("v").removePrefix("V").substringBefore('-')
    val parts = cleaned.split('.')
    if (parts.isEmpty()) return emptyList()
    return parts.map { segment ->
      segment.takeWhile { it.isDigit() }.toIntOrNull() ?: 0
    }
  }

  fun isNewerVersion(latest: String, current: String): Boolean {
    val a = parseVersion(latest)
    val b = parseVersion(current)
    if (a.isEmpty() || b.isEmpty()) return false
    val maxLen = maxOf(a.size, b.size)
    for (i in 0 until maxLen) {
      val av = a.getOrElse(i) { 0 }
      val bv = b.getOrElse(i) { 0 }
      if (av != bv) return av > bv
    }
    return false
  }

  fun hasNotificationPermission(context: Context): Boolean {
    return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
      ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) ==
        PackageManager.PERMISSION_GRANTED
    } else {
      NotificationManagerCompat.from(context).areNotificationsEnabled()
    }
  }

  fun schedulePeriodicCheck(context: Context) {
    runCatching {
      val constraints = Constraints.Builder()
        .setRequiredNetworkType(NetworkType.CONNECTED)
        .build()
      val request = PeriodicWorkRequestBuilder<UpdateCheckWorker>(12, TimeUnit.HOURS)
        .setConstraints(constraints)
        .build()
      WorkManager.getInstance(context.applicationContext).enqueueUniquePeriodicWork(
        WORK_NAME,
        ExistingPeriodicWorkPolicy.KEEP,
        request,
      )
    }
  }

  fun postUpdateNotification(
    context: Context,
    version: String,
    downloadUrl: String,
    releaseUrl: String,
  ): Boolean {
    val appContext = context.applicationContext
    if (!hasNotificationPermission(appContext)) return false
    val cleanVersion = version.trim().removePrefix("v").removePrefix("V")
    if (cleanVersion.isBlank()) return false

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      val manager = appContext.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
      val channel = NotificationChannel(
        CHANNEL_ID,
        "App updates",
        NotificationManager.IMPORTANCE_DEFAULT,
      ).apply {
        description = "Notifies you when a new Eldor release is ready to download."
      }
      manager.createNotificationChannel(channel)
    }

    val targetUrl = downloadUrl.takeIf { it.startsWith("https://") }
      ?: releaseUrl.takeIf { it.startsWith("https://") }
      ?: "https://github.com/Vdcds/eldor/releases/latest"

    val tapIntent = Intent(Intent.ACTION_VIEW, Uri.parse(targetUrl)).apply {
      addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    }
    val flags = PendingIntent.FLAG_UPDATE_CURRENT or
      (if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0)
    val pendingIntent = PendingIntent.getActivity(appContext, NOTIFICATION_ID, tapIntent, flags)

    val notification = NotificationCompat.Builder(appContext, CHANNEL_ID)
      .setSmallIcon(appContext.applicationInfo.icon)
      .setContentTitle("Eldor v$cleanVersion is available")
      .setContentText("A new update is ready. Tap to download the latest APK.")
      .setPriority(NotificationCompat.PRIORITY_DEFAULT)
      .setAutoCancel(true)
      .setContentIntent(pendingIntent)
      .build()

    return runCatching {
      NotificationManagerCompat.from(appContext).notify(NOTIFICATION_ID, notification)
      appContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        .edit()
        .putString(KEY_LAST_NOTIFIED, cleanVersion)
        .apply()
      true
    }.getOrDefault(false)
  }

  fun lastNotifiedVersion(context: Context): String {
    return context.applicationContext
      .getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
      .getString(KEY_LAST_NOTIFIED, "")
      .orEmpty()
  }
}

class UpdateCheckWorker(
  appContext: Context,
  params: WorkerParameters,
) : Worker(appContext, params) {
  override fun doWork(): Result {
    if (!UpdateNotifier.hasNotificationPermission(applicationContext)) {
      return Result.success()
    }
    return runCatching {
      val currentVersion = applicationContext.packageManager
        .getPackageInfo(applicationContext.packageName, 0)
        .versionName
        .orEmpty()
      if (currentVersion.isBlank()) return Result.success()

      val connection = (URL(UpdateNotifier.RELEASES_API).openConnection() as HttpURLConnection).apply {
        connectTimeout = 10_000
        readTimeout = 10_000
        setRequestProperty("Accept", "application/vnd.github+json")
        setRequestProperty("User-Agent", "Eldor/$currentVersion")
      }
      if (connection.responseCode !in 200..299) return Result.success()
      val body = connection.inputStream.bufferedReader().use { it.readText() }
      val json = JSONObject(body)
      val tag = json.optString("tag_name")
      val cleanLatest = tag.trim().removePrefix("v").removePrefix("V")
      if (!UpdateNotifier.isNewerVersion(cleanLatest, currentVersion)) {
        return Result.success()
      }
      if (UpdateNotifier.lastNotifiedVersion(applicationContext) == cleanLatest) {
        return Result.success()
      }
      var apkUrl = ""
      val assets = json.optJSONArray("assets")
      if (assets != null) {
        for (i in 0 until assets.length()) {
          val asset = assets.optJSONObject(i) ?: continue
          if (asset.optString("name").endsWith(".apk", ignoreCase = true)) {
            apkUrl = asset.optString("browser_download_url")
            break
          }
        }
      }
      val releaseUrl = json.optString("html_url")
      UpdateNotifier.postUpdateNotification(applicationContext, cleanLatest, apkUrl, releaseUrl)
      Result.success()
    }.getOrElse { Result.success() }
  }
}
