import { StyleSheet, View } from 'react-native';
import { ArrowDownToLine, Sparkles, X } from 'lucide-react-native';
import { AppButton, AppText, IconButton, Surface } from '@/components/primitives';
import {
  dismissUpdate,
  downloadAppUpdate,
  openReleaseNotes,
  useAppUpdate,
} from '@/services/appUpdates';
import { useLibrary } from '@/services/localLibrary';
import { formatBytes } from '@/services/libraryLogic';
import { color, space } from '@/theme';

export function UpdateBanner() {
  const update = useAppUpdate();
  const { state } = useLibrary();
  const available = update.available;

  if (!available || state.dismissedUpdateVersion === available.version) {
    return null;
  }

  return (
    <Surface variant="outlined" style={styles.card}>
      <View style={styles.header}>
        <View style={styles.eyebrowRow}>
          <Sparkles size={15} color={color.accent.primary} />
          <AppText variant="eyebrow" tone="brand">
            Update available · v{available.version}
          </AppText>
        </View>
        <IconButton
          icon={X}
          label="Dismiss update notice"
          onPress={() => void dismissUpdate(available.version)}
        />
      </View>
      <AppText variant="h3">{available.title}</AppText>
      <AppText variant="bodySmall" tone="secondary">
        {available.summary}
      </AppText>
      <View style={styles.actions}>
        <AppButton
          label={
            available.bytes > 0
              ? `Download APK (${formatBytes(available.bytes)})`
              : 'Download APK'
          }
          size="sm"
          leading={<ArrowDownToLine size={16} color={color.text.onAccent} />}
          onPress={() => downloadAppUpdate(available)}
        />
        <AppButton
          label="Release notes"
          size="sm"
          variant="ghost"
          onPress={() => openReleaseNotes(available)}
        />
      </View>
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: space[4],
    gap: space[2],
    borderColor: color.border.selected,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[2],
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: space[2],
    marginTop: space[2],
  },
});
