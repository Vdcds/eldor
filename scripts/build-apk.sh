#!/usr/bin/env bash
set -euo pipefail

project_dir="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
bundled_jdk="$project_dir/.local-build/gradle/jdks/eclipse_adoptium-17-amd64-linux.2"
macos_studio_jdk="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
bundled_sdk="$project_dir/.local-build/sdk"
macos_sdk="$HOME/Library/Android/sdk"
apk_dir="$project_dir/android/app/build/outputs/apk/release"
apk_path="$apk_dir/app-release.apk"

# Android Gradle Plugin in this project requires Java 17 or 21. Prefer the
# workspace's bundled JDK or macOS Android Studio JBR unless JAVA_HOME is
# already set to a supported version.
if [ -x "$bundled_jdk/bin/java" ]; then
  export JAVA_HOME="$bundled_jdk"
  export PATH="$JAVA_HOME/bin:$PATH"
elif [ -z "${JAVA_HOME:-}" ] && [ -x "$macos_studio_jdk/bin/java" ]; then
  export JAVA_HOME="$macos_studio_jdk"
  export PATH="$JAVA_HOME/bin:$PATH"
fi

if [ -d "$bundled_sdk" ]; then
  export ANDROID_HOME="$bundled_sdk"
  export ANDROID_SDK_ROOT="$bundled_sdk"
elif [ -z "${ANDROID_HOME:-}" ] && [ -d "$macos_sdk" ]; then
  export ANDROID_HOME="$macos_sdk"
  export ANDROID_SDK_ROOT="$macos_sdk"
fi

java_major="$(java -version 2>&1 | sed -n '1s/.*version "\([0-9][0-9]*\).*/\1/p')"
if [ "$java_major" != "17" ] && [ "$java_major" != "21" ]; then
  echo "Eldor's Android build needs Java 17 or 21. Set JAVA_HOME to a supported JDK." >&2
  exit 1
fi

if [ ! -x "$project_dir/android/gradlew" ]; then
  (cd "$project_dir" && pnpm exec expo prebuild --platform android --no-install)
fi

"$project_dir/android/gradlew" -p "$project_dir/android" --no-daemon :app:assembleRelease

if [ ! -f "$apk_path" ]; then
  echo "Android reported a successful build, but no release APK was found at: $apk_path" >&2
  exit 1
fi

echo
echo "APK ready: $apk_path"

if [ "${ELDOR_NO_OPEN:-0}" != "1" ]; then
  if command -v xdg-open >/dev/null 2>&1; then
    xdg-open "$apk_dir" >/dev/null 2>&1 &
  elif command -v open >/dev/null 2>&1; then
    open "$apk_dir" >/dev/null 2>&1 &
  else
    echo "Open this folder to send the APK: $apk_dir"
  fi
fi
