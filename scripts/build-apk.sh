#!/usr/bin/env bash
set -euo pipefail

project_dir="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
bundled_jdk="$project_dir/.local-build/gradle/jdks/eclipse_adoptium-17-amd64-linux.2"
bundled_sdk="$project_dir/.local-build/sdk"
apk_dir="$project_dir/android/app/build/outputs/apk/release"
apk_path="$apk_dir/app-release.apk"

# Android Gradle Plugin in this project is not compatible with Java 27. Prefer
# the workspace's JDK 17 when it is available, while still allowing callers to
# provide their own supported JAVA_HOME.
if [ -x "$bundled_jdk/bin/java" ]; then
  export JAVA_HOME="$bundled_jdk"
  export PATH="$JAVA_HOME/bin:$PATH"
fi

if [ -d "$bundled_sdk" ]; then
  export ANDROID_HOME="$bundled_sdk"
  export ANDROID_SDK_ROOT="$bundled_sdk"
fi

java_major="$(java -version 2>&1 | sed -n '1s/.*version "\([0-9][0-9]*\).*/\1/p')"
if [ "$java_major" != "17" ] && [ "$java_major" != "21" ]; then
  echo "Eldor's Android build needs Java 17 or 21. Set JAVA_HOME to a supported JDK." >&2
  exit 1
fi

"$project_dir/android/gradlew" -p "$project_dir/android" --no-daemon :app:assembleRelease

if [ ! -f "$apk_path" ]; then
  echo "Android reported a successful build, but no release APK was found at: $apk_path" >&2
  exit 1
fi

echo
echo "APK ready: $apk_path"

if command -v xdg-open >/dev/null 2>&1; then
  xdg-open "$apk_dir" >/dev/null 2>&1 &
else
  echo "Open this folder to send the APK: $apk_dir"
fi
