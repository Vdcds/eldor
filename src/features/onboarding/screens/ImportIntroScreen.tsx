import { useEffect, useRef } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import {
  FilePlus2,
  FolderOpen,
  LibraryBig,
  Radar,
  RotateCcw,
} from 'lucide-react-native';
import { AppButton, AppText, Screen, Surface } from '@/components/primitives';
import { PageHeader } from '@/components/content/PageHeader';
import { setOnboarded, useLibrary } from '@/services/localLibrary';
import { useImportQueue } from '@/features/imports/hooks/useImportQueue';
import { ImportQueue } from '@/features/imports/components/ImportQueue';
import { DeviceScanResults } from '@/features/imports/components/DeviceScanResults';
import { color, radii, space } from '@/theme';
export function ImportIntroScreen() {
  const router = useRouter();
  const { scan } = useLocalSearchParams<{ scan?: string }>();
  const queue = useImportQueue();
  const { state } = useLibrary();
  const hasReadyAudio = queue.jobs.some(
    (job) =>
      job.status === 'ready' &&
      /\.(mp3|m4a|m4b|aac|ogg|opus|wav|flac)$/i.test(job.name),
  );
  const startedScan = useRef(false);
  useEffect(() => {
    if (scan === 'true' && queue.available && !startedScan.current) {
      startedScan.current = true;
      queue.scanPhone();
    }
  }, [scan, queue]);
  async function finish() {
    await setOnboarded();
    const ready = queue.jobs.filter((job) => job.status === 'ready');
    const onlyAudio =
      ready.length > 0 &&
      ready.every((job) =>
        /\.(mp3|m4a|m4b|aac|ogg|opus|wav|flac)$/i.test(job.name),
      );
    router.replace(onlyAudio ? ('/audiobooks' as never) : '/library');
  }
  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <PageHeader
          title="Bring in your stories"
          description="One tap to find every comic, manga, book, PDF, and audiobook on your phone."
          back
        />
        <Image
          source={require('../../../../assets/runtime/eldor-vista.jpg')}
          contentFit="cover"
          style={styles.art}
        />
        <View style={styles.copy}>
          <AppText variant="h3">Every story, in one place.</AppText>
          <AppText tone="secondary">
            Scan your phone once to discover comics, books, and audiobooks
            scattered across Downloads, Telegram, Documents, and folders —
            indexed directly without duplicating files.
          </AppText>
          <AppText variant="bodySmall" tone="secondary">
            CBZ · CBR · CB7 · CBT · RAR · 7Z · PDF · EPUB · Text · Audio
          </AppText>
        </View>
        {!queue.available && (
          <AppText tone="secondary">
            Install the Eldor APK to scan your phone and open local files. Expo
            Go and the web preview cannot include Eldor’s native reader engine.
          </AppText>
        )}
        <AppButton
          label={
            queue.scanningDevice
              ? 'Scanning your phone…'
              : queue.hasScannedDevice
                ? 'Scan phone again'
                : 'Scan my whole phone'
          }
          disabled={!queue.available || queue.busy || queue.scanningDevice}
          leading={<Radar size={20} color={color.text.onAccent} />}
          onPress={queue.scanPhone}
        />
        {queue.scanningDevice && (
          <Surface variant="outlined" style={styles.scanningRow}>
            <ActivityIndicator color={color.accent.primary} />
            <AppText variant="bodySmall" tone="secondary">
              Searching Downloads, Documents, Telegram, Books, and folders…
            </AppText>
          </Surface>
        )}
        <DeviceScanResults
          files={queue.discovered}
          busy={queue.busy}
          onImport={queue.importDiscovered}
        />
        <ImportQueue />
        <View style={styles.moreSection}>
          <AppText variant="eyebrow" tone="brand">
            More ways to add files
          </AppText>
          <AppButton
            label="Pick a specific folder"
            variant="secondary"
            disabled={!queue.available || queue.busy}
            leading={<FolderOpen size={20} color={color.accent.primary} />}
            onPress={queue.selectFolder}
          />
          <AppButton
            label="Choose individual files"
            variant="secondary"
            disabled={!queue.available || queue.busy}
            leading={<FilePlus2 size={20} color={color.accent.primary} />}
            onPress={queue.selectFiles}
          />
          <AppButton
            label="Import extracted comic folder"
            variant="secondary"
            disabled={!queue.available || queue.busy}
            leading={<FolderOpen size={20} color={color.accent.primary} />}
            onPress={queue.selectComicFolder}
          />
          <AppButton
            label={
              state.libraryFolderUri
                ? 'Eldor Library backup connected'
                : 'Create Eldor Library backup folder'
            }
            variant="secondary"
            disabled={
              !queue.available || queue.busy || Boolean(state.libraryFolderUri)
            }
            leading={<LibraryBig size={20} color={color.accent.primary} />}
            onPress={queue.createLibrary}
          />
          {state.libraryFolderUri && (
            <AppButton
              label="Copy a folder into Eldor Library"
              variant="secondary"
              disabled={!queue.available || queue.busy}
              leading={<FolderOpen size={20} color={color.accent.primary} />}
              onPress={queue.addFolderToLibrary}
            />
          )}
          {!state.libraryFolderUri && (
            <AppButton
              label="Restore Eldor Library backup"
              variant="secondary"
              disabled={!queue.available || queue.busy}
              leading={<RotateCcw size={20} color={color.accent.primary} />}
              onPress={queue.restoreLibrary}
            />
          )}
          <AppText variant="bodySmall" tone="secondary">
            Tip: You can also tap any PDF, EPUB, CBZ, CBR, or CB7 in Files,
            Chrome, Telegram, or WhatsApp and choose “Open with Eldor”.
          </AppText>
        </View>
      </ScrollView>
      <View style={styles.footer}>
        {hasReadyAudio && (
          <AppButton
            label="Open audiobooks"
            variant="secondary"
            onPress={() => router.replace('/audiobooks' as never)}
          />
        )}
        <AppButton
          label={
            queue.jobs.some((job) => job.status === 'ready')
              ? 'Open my collection'
              : 'Done for now'
          }
          variant="ghost"
          onPress={() => void finish()}
        />
      </View>
    </Screen>
  );
}
const styles = StyleSheet.create({
  content: { paddingTop: space[4], paddingBottom: space[6], gap: space[4] },
  art: { width: '100%', height: 144, borderRadius: radii.lg },
  copy: { gap: space[2] },
  scanningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    padding: space[4],
  },
  moreSection: {
    gap: space[3],
    marginTop: space[4],
    paddingTop: space[4],
    borderTopWidth: 1,
    borderTopColor: color.border.subtle,
  },
  footer: { paddingVertical: space[3], gap: space[2] },
});
