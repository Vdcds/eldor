package expo.modules.eldorfiles

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.job.JobInfo
import android.app.job.JobParameters
import android.app.job.JobScheduler
import android.app.job.JobService
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import java.net.HttpURLConnection
import java.net.URL
import org.json.JSONObject

object UpdateNotifier {
  private const val CHANNEL_ID = "eldor_updates"
  private const val PREFS_NAME = "eldor_updates_prefs"
  private const val KEY_LAST_NOTIFIED = "last_notified_version"
  private const val JOB_ID = 7199
  private const val NOTIFICATION_ID = 7198
  private const val CHECK_INTERVAL_MS = 12L * 60L * 60L * 1000L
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
      val appContext = context.applicationContext
      val scheduler = appContext.getSystemService(Context.JOB_SCHEDULER_SERVICE) as? JobScheduler
        ?: return
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N && scheduler.getPendingJob(JOB_ID) != null) {
        return
      }
      val component = ComponentName(appContext, UpdateCheckJobService::class.java)
      val info = JobInfo.Builder(JOB_ID, component)
        .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
        .setPeriodic(CHECK_INTERVAL_MS)
        .setPersisted(false)
        .build()
      scheduler.schedule(info)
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

  fun checkInBackground(context: Context) {
    val appContext = context.applicationContext
    if (!hasNotificationPermission(appContext)) return
    runCatching {
      val currentVersion = appContext.packageManager
        .getPackageInfo(appContext.packageName, 0)
        .versionName
        .orEmpty()
      if (currentVersion.isBlank()) return

      val connection = (URL(RELEASES_API).openConnection() as HttpURLConnection).apply {
        connectTimeout = 10_000
        readTimeout = 10_000
        setRequestProperty("Accept", "application/vnd.github+json")
        setRequestProperty("User-Agent", "Eldor/$currentVersion")
      }
      if (connection.responseCode !in 200..299) return
      val body = connection.inputStream.bufferedReader().use { it.readText() }
      val json = JSONObject(body)
      val tag = json.optString("tag_name")
      val cleanLatest = tag.trim().removePrefix("v").removePrefix("V")
      if (!isNewerVersion(cleanLatest, currentVersion)) return
      if (lastNotifiedVersion(appContext) == cleanLatest) return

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
      postUpdateNotification(appContext, cleanLatest, apkUrl, releaseUrl)
    }
  }
}

class UpdateCheckJobService : JobService() {
  @Volatile private var worker: Thread? = null

  override fun onStartJob(params: JobParameters?): Boolean {
    worker = Thread {
      try {
        UpdateNotifier.checkInBackground(applicationContext)
      } finally {
        jobFinished(params, false)
      }
    }.apply {
      name = "eldor-update-check"
      isDaemon = true
      start()
    }
    return true
  }

  override fun onStopJob(params: JobParameters?): Boolean {
    worker?.interrupt()
    worker = null
    return false
  }
}
