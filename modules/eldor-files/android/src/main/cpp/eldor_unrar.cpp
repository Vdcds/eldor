/*
 * Eldor JNI bridge for official RARLAB UnRAR 7.3.3.
 *
 * UnRAR source code may be used in any software to handle RAR archives
 * without limitations free of charge, but cannot be used to develop RAR
 * (WinRAR) compatible archiver and to re-create RAR compression algorithm,
 * which is proprietary. Distribution of modified UnRAR source code in
 * separate form or as a part of other software is permitted, provided that
 * full text of this paragraph, starting from "UnRAR source code" words,
 * is included in license, or in documentation if license is not available,
 * and in source code comments of resulting package.
 */

#include <jni.h>
#include <sys/statvfs.h>
#include <cstdio>
#include <cstdint>
#include <cstring>
#include <mutex>
#include <string>

#ifndef _UNIX
#define _UNIX
#endif
#include "unrar/dll.hpp"

namespace {

std::mutex gUnrarMutex;

constexpr int64_t kMaxAllowedDictKB = 1024LL * 1024LL; // Allow up to 1 GB RAR5 dictionaries
constexpr int64_t kSpaceCheckIntervalBytes = 2LL * 1024LL * 1024LL;

struct ExtractContext {
  FILE *outFile = nullptr;
  std::string destinationRoot;
  int64_t maxEntryBytes = 128LL * 1024LL * 1024LL;
  int64_t reservedFreeBytes = 256LL * 1024LL * 1024LL;
  int64_t entryBytes = 0;
  int64_t bytesSinceSpaceCheck = 0;
  bool aborted = false;
  std::string errorMessage;
};

bool hasEnoughFreeSpace(const std::string &path, int64_t neededBytes, int64_t reservedFreeBytes) {
  struct statvfs st{};
  if (statvfs(path.c_str(), &st) != 0) {
    return true;
  }
  const uint64_t avail = static_cast<uint64_t>(st.f_bavail) * static_cast<uint64_t>(st.f_frsize);
  const uint64_t required = static_cast<uint64_t>(neededBytes) + static_cast<uint64_t>(reservedFreeBytes);
  return avail >= required;
}

std::string wideToUtf8(const wchar_t *src) {
  if (!src) return {};
  std::string out;
  for (const wchar_t *p = src; *p != 0; ++p) {
    const uint32_t cp = static_cast<uint32_t>(*p);
    if (cp <= 0x7F) {
      out.push_back(static_cast<char>(cp));
    } else if (cp <= 0x7FF) {
      out.push_back(static_cast<char>(0xC0 | ((cp >> 6) & 0x1F)));
      out.push_back(static_cast<char>(0x80 | (cp & 0x3F)));
    } else if (cp <= 0xFFFF) {
      out.push_back(static_cast<char>(0xE0 | ((cp >> 12) & 0x0F)));
      out.push_back(static_cast<char>(0x80 | ((cp >> 6) & 0x3F)));
      out.push_back(static_cast<char>(0x80 | (cp & 0x3F)));
    } else if (cp <= 0x10FFFF) {
      out.push_back(static_cast<char>(0xF0 | ((cp >> 18) & 0x07)));
      out.push_back(static_cast<char>(0x80 | ((cp >> 12) & 0x3F)));
      out.push_back(static_cast<char>(0x80 | ((cp >> 6) & 0x3F)));
      out.push_back(static_cast<char>(0x80 | (cp & 0x3F)));
    }
  }
  return out;
}

std::string rarErrorMessage(int code) {
  switch (code) {
    case ERAR_NO_MEMORY:
      return "not enough memory to unpack this RAR dictionary";
    case ERAR_BAD_DATA:
      return "corrupt archive data";
    case ERAR_BAD_ARCHIVE:
      return "invalid or damaged RAR archive";
    case ERAR_UNKNOWN_FORMAT:
      return "unsupported RAR format";
    case ERAR_EOPEN:
      return "could not open archive file";
    case ERAR_EREAD:
      return "could not read archive file";
    case ERAR_MISSING_PASSWORD:
    case ERAR_BAD_PASSWORD:
      return "password-protected RAR archives are not supported";
    case ERAR_LARGE_DICT:
      return "RAR dictionary size exceeds device limit";
    default:
      return "RAR unpack error code " + std::to_string(code);
  }
}

void throwIllegalArgument(JNIEnv *env, const std::string &message) {
  if (env->ExceptionCheck()) return;
  jclass cls = env->FindClass("java/lang/IllegalArgumentException");
  if (cls) {
    env->ThrowNew(cls, message.c_str());
    env->DeleteLocalRef(cls);
  }
}

int CALLBACK unrarCallback(UINT msg, LPARAM userData, LPARAM p1, LPARAM p2) {
  auto *ctx = reinterpret_cast<ExtractContext *>(userData);
  if (!ctx) return -1;

  switch (msg) {
    case UCM_PROCESSDATA: {
      if (ctx->aborted) return -1;
      if (!ctx->outFile) return 1;
      const auto size = static_cast<int64_t>(p2);
      if (size <= 0) return 1;

      ctx->entryBytes += size;
      if (ctx->entryBytes > ctx->maxEntryBytes) {
        ctx->errorMessage = "An archive entry exceeds 128 MB.";
        ctx->aborted = true;
        return -1;
      }

      ctx->bytesSinceSpaceCheck += size;
      if (ctx->bytesSinceSpaceCheck >= kSpaceCheckIntervalBytes || ctx->entryBytes == size) {
        ctx->bytesSinceSpaceCheck = 0;
        if (!hasEnoughFreeSpace(ctx->destinationRoot, size, ctx->reservedFreeBytes)) {
          ctx->errorMessage = "Not enough free space to unpack this archive. Eldor keeps 256 MB free for your phone.";
          ctx->aborted = true;
          return -1;
        }
      }

      const auto *addr = reinterpret_cast<const unsigned char *>(p1);
      const size_t written = std::fwrite(addr, 1, static_cast<size_t>(size), ctx->outFile);
      if (written != static_cast<size_t>(size)) {
        ctx->errorMessage = "Could not write extracted comic page to storage.";
        ctx->aborted = true;
        return -1;
      }
      return 1;
    }

    case UCM_LARGEDICT: {
      const auto dictKB = static_cast<int64_t>(p1);
      if (dictKB <= kMaxAllowedDictKB) {
        return 1; // Permit large RAR5 / WinRAR 7 dictionaries
      }
      ctx->errorMessage = "RAR archive dictionary exceeds 1 GB.";
      ctx->aborted = true;
      return 0;
    }

    case UCM_NEEDPASSWORD:
    case UCM_NEEDPASSWORDW: {
      ctx->errorMessage = "Password-protected RAR archives are not supported.";
      ctx->aborted = true;
      return -1;
    }

    case UCM_CHANGEVOLUME:
    case UCM_CHANGEVOLUMEW: {
      if (p2 == RAR_VOL_ASK) {
        ctx->errorMessage = "This is a split multi-part RAR archive.";
        ctx->aborted = true;
        return -1;
      }
      return 1;
    }

    default:
      return 1;
  }
}

} // namespace

extern "C" JNIEXPORT void JNICALL
Java_expo_modules_eldorfiles_UnrarNative_extractNative(
    JNIEnv *env,
    jclass /* clazz */,
    jstring jArchivePath,
    jstring jDestinationRoot,
    jlong maxEntryBytes,
    jlong reservedFreeBytes,
    jobject sink) {
  std::lock_guard<std::mutex> guard(gUnrarMutex);

  const char *archivePathRaw = env->GetStringUTFChars(jArchivePath, nullptr);
  const char *destRootRaw = env->GetStringUTFChars(jDestinationRoot, nullptr);
  if (!archivePathRaw || !destRootRaw) {
    if (archivePathRaw) env->ReleaseStringUTFChars(jArchivePath, archivePathRaw);
    if (destRootRaw) env->ReleaseStringUTFChars(jDestinationRoot, destRootRaw);
    throwIllegalArgument(env, "Invalid archive path.");
    return;
  }

  std::string archivePath(archivePathRaw);
  std::string destinationRoot(destRootRaw);
  env->ReleaseStringUTFChars(jArchivePath, archivePathRaw);
  env->ReleaseStringUTFChars(jDestinationRoot, destRootRaw);

  jclass sinkClass = env->GetObjectClass(sink);
  jmethodID prepareMethod = env->GetMethodID(
      sinkClass, "prepareEntry", "(Ljava/lang/String;JZ)Ljava/lang/String;");
  jmethodID extractedMethod = env->GetMethodID(
      sinkClass, "onEntryExtracted", "(Ljava/lang/String;)V");
  env->DeleteLocalRef(sinkClass);
  if (!prepareMethod || !extractedMethod) {
    throwIllegalArgument(env, "Internal RAR bridge initialization error.");
    return;
  }

  ExtractContext ctx;
  ctx.destinationRoot = destinationRoot;
  ctx.maxEntryBytes = static_cast<int64_t>(maxEntryBytes);
  ctx.reservedFreeBytes = static_cast<int64_t>(reservedFreeBytes);

  RAROpenArchiveDataEx openData{};
  openData.ArcName = const_cast<char *>(archivePath.c_str());
  openData.OpenMode = RAR_OM_EXTRACT;
  openData.Callback = unrarCallback;
  openData.UserData = reinterpret_cast<LPARAM>(&ctx);

  HANDLE handle = RAROpenArchiveEx(&openData);
  if (!handle || openData.OpenResult != ERAR_SUCCESS) {
    if (handle) RARCloseArchive(handle);
    const std::string detail = !ctx.errorMessage.empty()
        ? ctx.errorMessage
        : rarErrorMessage(static_cast<int>(openData.OpenResult));
    throwIllegalArgument(env, detail);
    return;
  }

  if ((openData.Flags & ROADF_ENCHEADERS) != 0) {
    RARCloseArchive(handle);
    throwIllegalArgument(env, "Password-protected RAR archives are not supported.");
    return;
  }

  RARSetCallback(handle, unrarCallback, reinterpret_cast<LPARAM>(&ctx));

  RARHeaderDataEx header{};
  while (true) {
    std::memset(&header, 0, sizeof(header));
    const int readResult = RARReadHeaderEx(handle, &header);
    if (readResult == ERAR_END_ARCHIVE) {
      break;
    }
    if (readResult != ERAR_SUCCESS) {
      RARCloseArchive(handle);
      const std::string detail = !ctx.errorMessage.empty()
          ? ctx.errorMessage
          : rarErrorMessage(readResult);
      throwIllegalArgument(env, detail);
      return;
    }

    if ((header.Flags & RHDF_ENCRYPTED) != 0) {
      RARCloseArchive(handle);
      throwIllegalArgument(env, "Password-protected RAR archives are not supported.");
      return;
    }

    std::string entryName = header.FileNameW[0] != 0
        ? wideToUtf8(header.FileNameW)
        : std::string(header.FileName);
    for (char &ch : entryName) {
      if (ch == '\\') ch = '/';
    }

    const bool isDirectory = (header.Flags & RHDF_DIRECTORY) != 0;
    const uint64_t unpackedSize =
        (static_cast<uint64_t>(header.UnpSizeHigh) << 32) | static_cast<uint64_t>(header.UnpSize);

    jstring jEntryName = env->NewStringUTF(entryName.c_str());
    auto jTargetPath = static_cast<jstring>(env->CallObjectMethod(
        sink, prepareMethod, jEntryName, static_cast<jlong>(unpackedSize),
        static_cast<jboolean>(isDirectory ? JNI_TRUE : JNI_FALSE)));
    if (env->ExceptionCheck()) {
      env->DeleteLocalRef(jEntryName);
      if (jTargetPath) env->DeleteLocalRef(jTargetPath);
      RARCloseArchive(handle);
      return;
    }

    if (!jTargetPath) {
      env->DeleteLocalRef(jEntryName);
      ctx.outFile = nullptr;
      ctx.entryBytes = 0;
      const int skipResult = RARProcessFile(handle, RAR_SKIP, nullptr, nullptr);
      if (skipResult != ERAR_SUCCESS && skipResult != ERAR_END_ARCHIVE) {
        RARCloseArchive(handle);
        const std::string detail = !ctx.errorMessage.empty()
            ? ctx.errorMessage
            : rarErrorMessage(skipResult);
        throwIllegalArgument(env, detail);
        return;
      }
      continue;
    }

    const char *targetPathRaw = env->GetStringUTFChars(jTargetPath, nullptr);
    std::string targetPath(targetPathRaw ? targetPathRaw : "");
    if (targetPathRaw) env->ReleaseStringUTFChars(jTargetPath, targetPathRaw);
    env->DeleteLocalRef(jTargetPath);

    ctx.outFile = std::fopen(targetPath.c_str(), "wb");
    if (!ctx.outFile) {
      env->DeleteLocalRef(jEntryName);
      RARCloseArchive(handle);
      throwIllegalArgument(env, "Could not create extracted page file.");
      return;
    }
    ctx.entryBytes = 0;
    ctx.bytesSinceSpaceCheck = 0;
    ctx.aborted = false;
    ctx.errorMessage.clear();

    const int processResult = RARProcessFile(handle, RAR_TEST, nullptr, nullptr);
    std::fclose(ctx.outFile);
    ctx.outFile = nullptr;

    if (processResult != ERAR_SUCCESS || ctx.aborted) {
      std::remove(targetPath.c_str());
      env->DeleteLocalRef(jEntryName);
      RARCloseArchive(handle);
      const std::string detail = !ctx.errorMessage.empty()
          ? ctx.errorMessage
          : rarErrorMessage(processResult);
      throwIllegalArgument(env, detail);
      return;
    }

    env->CallVoidMethod(sink, extractedMethod, jEntryName);
    env->DeleteLocalRef(jEntryName);
    if (env->ExceptionCheck()) {
      RARCloseArchive(handle);
      return;
    }
  }

  RARCloseArchive(handle);
}
