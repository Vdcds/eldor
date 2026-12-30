import { useSyncExternalStore } from 'react';
import Constants from 'expo-constants';
import { Linking } from 'react-native';
import { nativeFiles } from './nativeFiles';
import { getLibrary, saveState } from './localLibrary';
import {
  extractReleaseSummary,
  isUpdateNewer,
  normalizeVersion,
} from './updateVersion';

export {
  compareVersions,
  extractReleaseSummary,
  isUpdateNewer,
  normalizeVersion,
} from './updateVersion';

export const RELEASES_API_URL =
  'https://api.github.com/repos/Vdcds/eldor/releases/latest';
export const RELEASES_PAGE_URL =
  'https://github.com/Vdcds/eldor/releases/latest';

export type AppUpdateInfo = {
  version: string;
  tag: string;
  title: string;
  summary: string;
  downloadUrl: string;
  releaseUrl: string;
  bytes: number;
};

type UpdateSnapshot = {
  currentVersion: string;
  checking: boolean;
  checkedAt: number;
  available: AppUpdateInfo | null;
  error: string | null;
  notificationsAllowed: boolean;
};

const currentVersion =
  Constants.expoConfig?.version ??
  (Constants as { manifest2?: { extra?: { expoClient?: { version?: string } } } })
    .manifest2?.extra?.expoClient?.version ??
  '0.7.0';

let snapshot: UpdateSnapshot = {
  currentVersion,
  checking: false,
  checkedAt: 0,
  available: null,
  error: null,
  notificationsAllowed: Boolean(nativeFiles?.hasNotificationPermission()),
};

const listeners = new Set<() => void>();
const emit = (patch: Partial<UpdateSnapshot>) => {
  snapshot = { ...snapshot, ...patch };
  listeners.forEach((listener) => listener());
};

const AUTO_CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000;

type GitHubReleaseAsset = {
  name?: string;
  size?: number;
  browser_download_url?: string;
};

type GitHubReleasePayload = {
  tag_name?: string;
  name?: string;
  body?: string;
  html_url?: string;
  assets?: GitHubReleaseAsset[];
};

export async function checkForAppUpdate(
  options: { force?: boolean; notify?: boolean } = {},
): Promise<AppUpdateInfo | null> {
  const { force = false, notify = true } = options;
  const now = Date.now();
  if (
    !force &&
    (snapshot.checking ||
      (snapshot.checkedAt > 0 && now - snapshot.checkedAt < AUTO_CHECK_INTERVAL_MS))
  ) {
    return snapshot.available;
  }

  emit({
    checking: true,
    error: null,
    notificationsAllowed: Boolean(nativeFiles?.hasNotificationPermission()),
  });

  try {
    const response = await fetch(RELEASES_API_URL, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': `Eldor/${snapshot.currentVersion}`,
      },
    });
    if (!response.ok) {
      throw new Error(`Could not check updates (HTTP ${response.status}).`);
    }
    const data = (await response.json()) as GitHubReleasePayload;
    const tag = data.tag_name ?? '';
    const version = normalizeVersion(tag);
    if (!isUpdateNewer(version, snapshot.currentVersion)) {
      emit({ checking: false, checkedAt: now, available: null, error: null });
      return null;
    }

    const apkAsset = data.assets?.find((asset) =>
      asset.name?.toLowerCase().endsWith('.apk'),
    );
    const info: AppUpdateInfo = {
      version,
      tag: tag || `v${version}`,
      title: data.name?.trim() || `Eldor v${version}`,
      summary: extractReleaseSummary(data.body),
      downloadUrl: apkAsset?.browser_download_url ?? data.html_url ?? RELEASES_PAGE_URL,
      releaseUrl: data.html_url ?? RELEASES_PAGE_URL,
      bytes: apkAsset?.size ?? 0,
    };

    emit({ checking: false, checkedAt: now, available: info, error: null });

    const alreadyNotified = getLibrary().state.notifiedUpdateVersion === version;
    if (notify && nativeFiles && !alreadyNotified) {
      const posted = nativeFiles.notifyUpdateAvailable(
        version,
        info.downloadUrl,
        info.releaseUrl,
      );
      if (posted) {
        void saveState((state) => ({
          ...state,
          notifiedUpdateVersion: version,
        })).catch(() => {});
      }
    }
    return info;
  } catch (error) {
    emit({
      checking: false,
      checkedAt: force ? now : snapshot.checkedAt,
      error: force
        ? error instanceof Error
          ? error.message
          : 'Could not reach GitHub Releases.'
        : null,
    });
    return snapshot.available;
  }
}

export async function maybeRequestUpdateNotificationsOnce(): Promise<void> {
  if (!nativeFiles) return;
  if (nativeFiles.hasNotificationPermission()) {
    emit({ notificationsAllowed: true });
    return;
  }
  const state = getLibrary().state;
  if (state.askedNotifications) return;
  await saveState((current) => ({ ...current, askedNotifications: true })).catch(
    () => {},
  );
  await enableUpdateNotifications();
}

export async function enableUpdateNotifications(): Promise<boolean> {
  if (!nativeFiles) return false;
  const granted = await nativeFiles.requestNotificationPermission();
  emit({ notificationsAllowed: granted });
  if (granted && snapshot.available) {
    nativeFiles.notifyUpdateAvailable(
      snapshot.available.version,
      snapshot.available.downloadUrl,
      snapshot.available.releaseUrl,
    );
  }
  return granted;
}

export function dismissUpdate(version: string) {
  return saveState((state) => ({
    ...state,
    dismissedUpdateVersion: version,
  }));
}

export function downloadAppUpdate(info: AppUpdateInfo) {
  void Linking.openURL(info.downloadUrl);
}

export function openReleaseNotes(info?: AppUpdateInfo | null) {
  void Linking.openURL(info?.releaseUrl ?? RELEASES_PAGE_URL);
}

export function useAppUpdate() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    () => snapshot,
    () => snapshot,
  );
}
