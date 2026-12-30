package expo.modules.eldorfiles

import android.Manifest
import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.OpenableColumns
import android.provider.Settings
import android.view.KeyEvent
import android.view.Window
import android.view.WindowManager
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.documentfile.provider.DocumentFile
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import java.util.concurrent.atomic.AtomicBoolean
import org.json.JSONArray
import org.json.JSONObject

class EldorFilesModule : Module() {
  private val files by lazy { LocalFiles(appContext.reactContext!!) }
  private val cancelled = AtomicBoolean(false)
  private val volumePaging = AtomicBoolean(false)
  private val importLock = Mutex()
  private var folderPromise: Promise? = null
  private var allFilesPromise: Promise? = null
  private var notificationsPromise: Promise? = null
  private var pendingOpenFile: JSONObject? = null
  private var lastIntentKey: String? = null
  private var wrappedWindow: Window? = null
  private var originalCallback: Window.Callback? = null

  private fun checkAllFilesAccess(): Boolean {
    val ctx = appContext.reactContext ?: return false
    return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
      Environment.isExternalStorageManager()
    } else {
      ContextCompat.checkSelfPermission(ctx, Manifest.permission.READ_EXTERNAL_STORAGE) ==
        PackageManager.PERMISSION_GRANTED
    }
  }

  private fun resolveDisplayName(uri: Uri, fallbackMime: String?): String {
    val ctx = appContext.reactContext
    var name: String? = null
    if (uri.scheme == "content" && ctx != null) {
      runCatching {
        ctx.contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { cursor ->
          if (cursor.moveToFirst()) {
            val idx = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME)
            if (idx >= 0) name = cursor.getString(idx)
          }
        }
      }
    }
    if (name.isNullOrBlank()) {
      name = uri.lastPathSegment?.substringAfterLast('/')
    }
    val cleaned = (name ?: "Document").replace(Regex("[\\\\/:*?\"<>|]"), " ").trim().ifBlank { "Document" }
    if (cleaned.contains('.') && cleaned.substringAfterLast('.', "").length in 2..5) {
      return cleaned
    }
    val mime = (if (uri.scheme == "content" && ctx != null) ctx.contentResolver.getType(uri) else null)
      ?: fallbackMime
      ?: ""
    val ext = when (mime.lowercase()) {
      "application/pdf" -> "pdf"
      "application/epub+zip" -> "epub"
      "application/vnd.comicbook+zip", "application/x-cbz" -> "cbz"
      "application/vnd.comicbook-rar", "application/x-cbr", "application/x-rar-compressed", "application/vnd.rar" -> "cbr"
      "application/x-cb7", "application/x-7z-compressed" -> "cb7"
      "application/x-cbt", "application/x-tar" -> "cbt"
      "application/zip" -> "zip"
      "text/markdown" -> "md"
      "text/plain" -> "txt"
      "audio/mp4", "audio/x-m4a" -> "m4a"
      "audio/mpeg" -> "mp3"
      "audio/ogg" -> "ogg"
      "audio/flac" -> "flac"
      "audio/wav" -> "wav"
      else -> ""
    }
    return if (ext.isNotBlank()) "$cleaned.$ext" else cleaned
  }

  private fun handleIncomingIntent(intent: Intent?, emitEvent: Boolean) {
    if (intent == null) return
    val action = intent.action ?: return
    val uri: Uri? = when (action) {
      Intent.ACTION_VIEW -> intent.data
      Intent.ACTION_SEND -> {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
          intent.getParcelableExtra(Intent.EXTRA_STREAM, Uri::class.java)
        } else {
          @Suppress("DEPRECATION")
          intent.getParcelableExtra(Intent.EXTRA_STREAM)
        }
      }
      else -> null
    }
    if (uri == null) return
    if (uri.scheme != "content" && uri.scheme != "file") return
    val key = "$action::${uri}"
    if (key == lastIntentKey) return
    lastIntentKey = key
    val name = resolveDisplayName(uri, intent.type)
    val payload = JSONObject().put("uri", uri.toString()).put("name", name)
    synchronized(this) {
      pendingOpenFile = payload
    }
    if (emitEvent) {
      sendEvent("onOpenFile", mapOf("uri" to uri.toString(), "name" to name))
    }
  }

  private fun updateVolumeCallback(enabled: Boolean) {
    volumePaging.set(enabled)
    val activity = appContext.currentActivity ?: return
    activity.runOnUiThread {
      val window = activity.window ?: return@runOnUiThread
      if (enabled) {
        if (wrappedWindow === window) return@runOnUiThread
        unwrapVolumeCallback()
        val delegate = window.callback ?: return@runOnUiThread
        wrappedWindow = window
        originalCallback = delegate
        window.callback = VolumeKeyCallback(delegate, volumePaging) { direction ->
          sendEvent("onVolumeKey", mapOf("direction" to direction))
        }
      } else {
        unwrapVolumeCallback()
      }
    }
  }

  private fun unwrapVolumeCallback() {
    val window = wrappedWindow
    val original = originalCallback
    if (window != null && original != null && window.callback is VolumeKeyCallback) {
      window.callback = original
    }
    wrappedWindow = null
    originalCallback = null
  }

  override fun definition() = ModuleDefinition {
    Name("EldorFiles")
    Events("onImportProgress", "onVolumeKey", "onOpenFile")

    OnCreate {
      handleIncomingIntent(appContext.currentActivity?.intent, emitEvent = false)
      appContext.reactContext?.let { UpdateNotifier.schedulePeriodicCheck(it) }
    }

    OnActivityEntersForeground {
      handleIncomingIntent(appContext.currentActivity?.intent, emitEvent = true)
      allFilesPromise?.let { pending ->
        allFilesPromise = null
        pending.resolve(checkAllFilesAccess())
      }
      notificationsPromise?.let { pending ->
        notificationsPromise = null
        val ctx = appContext.reactContext
        pending.resolve(ctx != null && UpdateNotifier.hasNotificationPermission(ctx))
      }
    }

    Function("hasNotificationPermission") {
      val ctx = appContext.reactContext ?: return@Function false
      UpdateNotifier.hasNotificationPermission(ctx)
    }

    AsyncFunction("requestNotificationPermission") { promise: Promise ->
      val ctx = appContext.reactContext
      if (ctx == null) {
        promise.resolve(false)
        return@AsyncFunction
      }
      if (UpdateNotifier.hasNotificationPermission(ctx)) {
        promise.resolve(true)
        return@AsyncFunction
      }
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        notificationsPromise?.resolve(false)
        notificationsPromise = promise
        ActivityCompat.requestPermissions(
          appContext.throwingActivity,
          arrayOf(Manifest.permission.POST_NOTIFICATIONS),
          7197,
        )
      } else {
        promise.resolve(UpdateNotifier.hasNotificationPermission(ctx))
      }
    }

    Function("notifyUpdateAvailable") { version: String, downloadUrl: String, releaseUrl: String ->
      val ctx = appContext.reactContext ?: return@Function false
      UpdateNotifier.postUpdateNotification(ctx, version, downloadUrl, releaseUrl)
    }

    OnNewIntent { intent ->
      appContext.currentActivity?.intent = intent
      handleIncomingIntent(intent, emitEvent = true)
    }

    Function("hasAllFilesAccess") {
      checkAllFilesAccess()
    }

    AsyncFunction("requestAllFilesAccess") { promise: Promise ->
      if (checkAllFilesAccess()) {
        promise.resolve(true)
        return@AsyncFunction
      }
      val activity = appContext.throwingActivity
      allFilesPromise?.resolve(false)
      allFilesPromise = promise
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
        val appIntent = Intent(
          Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION,
          Uri.parse("package:${activity.packageName}"),
        )
        val fallbackIntent = Intent(Settings.ACTION_MANAGE_ALL_FILES_ACCESS_PERMISSION)
        runCatching {
          activity.startActivityForResult(appIntent, 7195)
        }.onFailure {
          runCatching {
            activity.startActivityForResult(fallbackIntent, 7195)
          }.onFailure { error ->
            allFilesPromise = null
            promise.reject("E_ALL_FILES", error.message ?: "Could not open Android file access settings.", error)
          }
        }
      } else {
        ActivityCompat.requestPermissions(
          activity,
          arrayOf(Manifest.permission.READ_EXTERNAL_STORAGE),
          7196,
        )
      }
    }

    AsyncFunction("scanDeviceStorage").SuspendBody { ->
      withContext(Dispatchers.IO) { files.scanDeviceStorage() }
    }

    AsyncFunction("consumePendingOpenFile").SuspendBody { ->
      synchronized(this@EldorFilesModule) {
        val current = pendingOpenFile
        pendingOpenFile = null
        current?.toString()
      }
    }

    AsyncFunction("readState").SuspendBody { -> withContext(Dispatchers.IO) { files.readState() } }
    AsyncFunction("writeState").SuspendBody { json: String -> withContext(Dispatchers.IO) { files.writeState(json) } }
    AsyncFunction("readLibraryBackup").SuspendBody { libraryUri: String ->
      withContext(Dispatchers.IO) { files.readLibraryBackup(libraryUri) }
    }
    AsyncFunction("writeLibraryBackup").SuspendBody { libraryUri: String, json: String ->
      withContext(Dispatchers.IO) { files.writeLibraryBackup(libraryUri, json) }
    }
    Function("setKeepAwake") { enabled: Boolean ->
      val activity = appContext.currentActivity ?: return@Function
      activity.runOnUiThread {
        if (enabled) activity.window?.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        else activity.window?.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
      }
    }
    Function("setVolumePagingEnabled") { enabled: Boolean ->
      updateVolumeCallback(enabled)
    }
    OnDestroy {
      volumePaging.set(false)
      appContext.currentActivity?.runOnUiThread {
        unwrapVolumeCallback()
        appContext.currentActivity?.window?.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
      }
    }
    AsyncFunction("list").SuspendBody { -> withContext(Dispatchers.IO) { files.list() } }
    AsyncFunction("remove").SuspendBody { id: String -> withContext(Dispatchers.IO) { files.remove(id) } }
    AsyncFunction("setReadingKind").SuspendBody { id: String, kind: String -> withContext(Dispatchers.IO) { files.setReadingKind(id, kind) } }
    AsyncFunction("sections").SuspendBody { id: String -> withContext(Dispatchers.IO) { files.sections(id) } }
    AsyncFunction("section").SuspendBody { id: String, index: Int -> withContext(Dispatchers.IO) { files.section(id, index) } }
    AsyncFunction("pageImage").SuspendBody { id: String, index: Int, preset: String -> withContext(Dispatchers.IO) { files.pageImage(id, index, preset) } }
    Function("cancelImport") { cancelled.set(true) }
    AsyncFunction("importDocument").SuspendBody { uri: String, name: String ->
      importLock.withLock {
        cancelled.set(false)
        withContext(Dispatchers.IO) {
          files.import(uri, name, { stage, count -> sendEvent("onImportProgress", mapOf("name" to name, "stage" to stage, "pages" to count)) }, { cancelled.get() })
        }
      }
    }
    AsyncFunction("importComicFolder").SuspendBody { uri: String, libraryUri: String ->
      importLock.withLock {
        cancelled.set(false)
        withContext(Dispatchers.IO) {
          files.importComicFolder(uri, libraryUri, { stage, count -> sendEvent("onImportProgress", mapOf("name" to "Comic folder", "stage" to stage, "pages" to count)) }, { cancelled.get() })
        }
      }
    }
    AsyncFunction("audioSource").SuspendBody { id: String -> withContext(Dispatchers.IO) { files.audioSource(id) } }
    AsyncFunction("chooseFolder") { promise: Promise ->
      check(folderPromise == null) { "A folder picker is already open." }
      folderPromise = promise
      appContext.throwingActivity.startActivityForResult(Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).apply {
        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION or Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION)
      }, 7194)
    }
    OnActivityResult { _, (requestCode, resultCode, data) ->
      if (requestCode == 7194) {
        val uri = data?.data
        if (resultCode == Activity.RESULT_OK && uri != null) {
          runCatching { appContext.reactContext!!.contentResolver.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION) }
          folderPromise?.resolve(uri.toString())
        } else folderPromise?.resolve(null)
        folderPromise = null
      } else if (requestCode == 7195) {
        allFilesPromise?.resolve(checkAllFilesAccess())
        allFilesPromise = null
      }
    }
    AsyncFunction("createLibraryFolder").SuspendBody { parentUri: String ->
      withContext(Dispatchers.IO) { files.createLibraryFolder(parentUri) }
    }
    AsyncFunction("copyIntoLibrary").SuspendBody { libraryUri: String, sourceUri: String, filename: String ->
      withContext(Dispatchers.IO) { files.copyIntoLibrary(libraryUri, sourceUri, filename) }
    }
    AsyncFunction("copyFolderIntoLibrary").SuspendBody { libraryUri: String, sourceUri: String ->
      withContext(Dispatchers.IO) { files.copyFolderIntoLibrary(libraryUri, sourceUri) }
    }
    AsyncFunction("downloadMangaDexChapter").SuspendBody { libraryUri: String, chapterId: String, title: String, chapter: String ->
      withContext(Dispatchers.IO) { files.downloadMangaDexChapter(libraryUri, chapterId, title, chapter) }
    }
    AsyncFunction("scanFolder").SuspendBody { uri: String -> withContext(Dispatchers.IO) {
      val root = DocumentFile.fromTreeUri(appContext.reactContext!!, Uri.parse(uri)) ?: error("Cannot open this folder.")
      val result = JSONArray(); var visited = 0
      fun scan(directory: DocumentFile, depth: Int) {
        require(depth <= 20 && visited <= 20000) { "Folder is too large. Choose a smaller subfolder." }
        directory.listFiles().forEach { file ->
          visited++
          if (file.isDirectory) scan(file, depth + 1)
          else if (file.name?.substringAfterLast('.', "")?.lowercase() in setOf("cbz", "cbr", "cb7", "cbt", "rar", "7z", "zip", "pdf", "epub", "txt", "md", "jpg", "jpeg", "png", "webp", "mp3", "m4a", "m4b", "aac", "ogg", "opus", "wav", "flac")) {
            result.put(JSONObject().put("uri", file.uri.toString()).put("name", file.name))
          }
        }
      }
      scan(root, 0); result.toString()
    } }
  }
}

private class VolumeKeyCallback(
  private val delegate: Window.Callback,
  private val enabled: AtomicBoolean,
  private val onVolume: (String) -> Unit,
) : Window.Callback by delegate {
  override fun dispatchKeyEvent(event: KeyEvent?): Boolean {
    if (event != null && enabled.get()) {
      val direction = when (event.keyCode) {
        KeyEvent.KEYCODE_VOLUME_UP -> "up"
        KeyEvent.KEYCODE_VOLUME_DOWN -> "down"
        else -> null
      }
      if (direction != null) {
        if (event.action == KeyEvent.ACTION_DOWN) onVolume(direction)
        return true
      }
    }
    return delegate.dispatchKeyEvent(event)
  }
}
