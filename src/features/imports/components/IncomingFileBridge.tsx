import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import {
  ActivityIndicator,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { AppText, IconButton } from '@/components/primitives';
import { nativeFiles, type OpenFileEvent } from '@/services/nativeFiles';
import {
  messageOf,
  refreshLibrary,
  setOnboarded,
} from '@/services/localLibrary';
import { successFeedback } from '@/services/feedback';
import type { LibraryItem } from '@/types/library';
import { color, radii, space } from '@/theme';

export function IncomingFileBridge() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [banner, setBanner] = useState<{
    message: string;
    loading: boolean;
    isError?: boolean;
  } | null>(null);
  const openingRef = useRef(false);

  const openIncoming = useCallback(
    async (file: OpenFileEvent) => {
      if (!nativeFiles || openingRef.current) return;
      openingRef.current = true;
      setBanner({ message: `Opening ${file.name}…`, loading: true });
      try {
        const raw = await nativeFiles.importDocument(file.uri, file.name);
        const parsed = JSON.parse(raw) as {
          duplicate: boolean;
          item: LibraryItem;
        };
        await setOnboarded();
        await refreshLibrary();
        setBanner(null);
        successFeedback();
        if (parsed.item.format === 'audio') {
          router.push({
            pathname: '/audiobook/[documentId]' as never,
            params: { documentId: parsed.item.id },
          });
        } else {
          router.push({
            pathname: '/reader/[documentId]',
            params: { documentId: parsed.item.id },
          });
        }
      } catch (error) {
        setBanner({
          message: `Could not open ${file.name}: ${messageOf(error)}`,
          loading: false,
          isError: true,
        });
      } finally {
        openingRef.current = false;
      }
    },
    [router],
  );

  useEffect(() => {
    if (!nativeFiles) return;
    let active = true;
    void nativeFiles
      .consumePendingOpenFile()
      .then((raw) => {
        if (!active || !raw) return;
        const parsed = JSON.parse(raw) as OpenFileEvent;
        if (parsed.uri && parsed.name) void openIncoming(parsed);
      })
      .catch(() => {});

    const subscription = nativeFiles.addListener('onOpenFile', (event) => {
      if (event.uri && event.name) void openIncoming(event);
    });
    return () => {
      active = false;
      subscription.remove();
    };
  }, [openIncoming]);

  if (!banner) return null;

  return (
    <View
      style={[
        styles.banner,
        banner.isError && styles.errorBanner,
        { top: Math.max(insets.top, space[3]) + space[2] },
      ]}
    >
      {banner.loading && <ActivityIndicator color={color.accent.primary} />}
      <AppText variant="bodySmall" style={styles.copy} numberOfLines={3}>
        {banner.message}
      </AppText>
      {!banner.loading && (
        <IconButton
          icon={X}
          label="Dismiss open file error"
          onPress={() => setBanner(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    left: space[4],
    right: space[4],
    zIndex: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingHorizontal: space[4],
    paddingVertical: space[3],
    borderRadius: radii.md,
    backgroundColor: color.background.surface,
    borderWidth: 1,
    borderColor: color.border.selected,
  },
  errorBanner: {
    borderColor: color.status.error,
  },
  copy: { flex: 1 },
});
