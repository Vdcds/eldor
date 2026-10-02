import { useEffect, useRef } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  FolderOpen,
  FilePlus2,
  LibraryBig,
  RotateCcw,
} from 'lucide-react-native';
import { AppButton, AppText, Screen } from '@/components/primitives';
import { PageHeader } from '@/components/content/PageHeader';
import { setOnboarded, useLibrary } from '@/services/localLibrary';
import { useImportQueue } from '@/features/imports/hooks/useImportQueue';
import { ImportQueue } from '@/features/imports/components/ImportQueue';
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
      queue.selectFolder();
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
          description="Books, comics and audiobooks from your phone."
          back
        />
        <Image
          source={require('../../../../assets/runtime/eldor-vista.jpg')}
          contentFit="cover"
          style={styles.art}
        />
        <View style={styles.copy}>
          <AppText variant="h3">Your files stay yours.</AppText>
          <AppText tone="secondary">
            Eldor scans only the folder you choose and its subfolders. Your
            originals stay untouched.
          </AppText>
          <AppText variant="bodySmall" tone="secondary">
            Create Eldor Library once to keep a recoverable source folder for
            your files and future downloads.
          </AppText>
          <AppText variant="bodySmall" tone="secondary">
            CBZ · CBR · PDF · EPUB · Text · Images · Audio
          </AppText>
        </View>
        {!queue.available && (
          <AppText tone="secondary">
            Install the Eldor APK to allow folder access. Expo Go and the web
            preview cannot include Eldor’s local file reader.
          </AppText>
        )}
        <AppButton
          label={
            state.libraryFolderUri
              ? 'Eldor Library connected'
              : 'Create Eldor Library'
          }
          disabled={
            !queue.available || queue.busy || Boolean(state.libraryFolderUri)
          }
          leading={<LibraryBig size={20} color={color.text.onAccent} />}
          onPress={queue.createLibrary}
        />
        {state.libraryFolderUri && (
          <AppButton
            label="Add a folder to Eldor Library"
            variant="secondary"
            disabled={!queue.available || queue.busy}
            leading={<FolderOpen size={20} color={color.accent.primary} />}
            onPress={queue.addFolderToLibrary}
          />
        )}
        {!state.libraryFolderUri && (
          <AppButton
            label="Restore Eldor Library"
            variant="secondary"
            disabled={!queue.available || queue.busy}
            leading={<RotateCcw size={20} color={color.accent.primary} />}
            onPress={queue.restoreLibrary}
          />
        )}
        <AppButton
          label="Allow files"
          disabled={!queue.available || queue.busy}
          leading={<FolderOpen size={20} color={color.text.onAccent} />}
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
          label="Import comic folder"
          variant="secondary"
          disabled={!queue.available || queue.busy}
          leading={<FolderOpen size={20} color={color.accent.primary} />}
          onPress={queue.selectComicFolder}
        />
        <AppText variant="bodySmall" tone="secondary">
          Choose an extracted comic’s folder to collect all its pages into one
          book. ZIP-based CBR files can be picked directly.
        </AppText>
        <ImportQueue />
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
  footer: { paddingVertical: space[3], gap: space[2] },
});
