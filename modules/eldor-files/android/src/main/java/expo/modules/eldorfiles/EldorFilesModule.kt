package expo.modules.eldorfiles

import android.app.Activity
import android.content.Intent
import android.net.Uri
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
  private val importLock = Mutex()
  private var folderPromise: Promise? = null
  override fun definition() = ModuleDefinition {
    Name("EldorFiles")
    Events("onImportProgress")
    AsyncFunction("readState").SuspendBody { -> withContext(Dispatchers.IO) { files.readState() } }
    AsyncFunction("writeState").SuspendBody { json: String -> withContext(Dispatchers.IO) { files.writeState(json) } }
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
        require(depth <= 20 && visited <= 10000) { "Folder is too large. Choose a smaller subfolder." }
        directory.listFiles().forEach { file ->
          visited++
          if (file.isDirectory) scan(file, depth + 1)
          else if (file.name?.substringAfterLast('.', "")?.lowercase() in setOf("cbz", "cbr", "zip", "pdf", "epub", "txt", "md", "jpg", "jpeg", "png", "webp", "mp3", "m4a", "m4b", "aac", "ogg", "opus", "wav", "flac")) {
            result.put(JSONObject().put("uri", file.uri.toString()).put("name", file.name))
          }
        }
      }
      scan(root, 0); result.toString()
    } }
  }
}
