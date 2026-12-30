import { useRouter } from 'expo-router';
import {
  Bell,
  BookOpen,
  Clock3,
  Download,
  Headphones,
  Highlighter,
  Palette,
  RefreshCw,
  Settings2,
} from 'lucide-react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  AppText,
  Screen,
  SettingRow,
  StatCard,
  Surface,
} from '@/components/primitives';
import { PageHeader } from '@/components/content/PageHeader';
import { color, space } from '@/theme';
import { useLibrary } from '@/services/localLibrary';
import { audiobookItems, readingItems } from '@/services/libraryLogic';
import {
  checkForAppUpdate,
  downloadAppUpdate,
  enableUpdateNotifications,
  useAppUpdate,
} from '@/services/appUpdates';
import { nativeFiles } from '@/services/nativeFiles';
import { ProfileHero } from '../components/ProfileHero';

export function ProfileScreen() {
  const router = useRouter();
  const { items, state } = useLibrary();
  const update = useAppUpdate();
  const stories = readingItems(items);
  const audiobooks = audiobookItems(items);
  const updateDescription = update.checking
    ? 'Checking GitHub Releases…'
    : update.available
      ? `v${update.available.version} ready — tap to download APK`
      : update.error
        ? update.error
        : update.checkedAt > 0
          ? `Up to date · v${update.currentVersion}`
          : `Installed v${update.currentVersion} · Tap to check`;

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <PageHeader
          centered
          title="Your space"
          eyebrow="A place of your own"
          description="Everything you read, kept close."
        />
        <ProfileHero storyCount={stories.length} />
        <AppText variant="eyebrow" tone="brand" style={styles.centerText}>
          At a glance
        </AppText>
        <View style={styles.stats}>
          <StatCard
            value={String(stories.length)}
            label="Stories"
            icon={BookOpen}
          />
          <StatCard
            value={String(state.notes.length)}
            label="Saved notes"
            icon={Highlighter}
          />
          <StatCard
            value={String(Object.keys(state.progress).length)}
            label="Started"
            icon={Clock3}
          />
        </View>
        <View style={styles.section}>
          <AppText variant="h3">Library & preferences</AppText>
          <Surface style={styles.rows}>
            <SettingRow
              title="Notes & Bookmarks"
              icon={Highlighter}
              onPress={() => router.push('/notes')}
            />
            <SettingRow
              title={`Audiobooks${audiobooks.length ? ` (${audiobooks.length})` : ''}`}
              icon={Headphones}
              onPress={() => router.push('/audiobooks' as never)}
            />
            <SettingRow
              title="On this device"
              icon={Download}
              onPress={() => router.push('/downloads')}
            />
            <SettingRow
              title="Reading Preferences"
              icon={Settings2}
              onPress={() => router.push('/settings/reader')}
            />
            <SettingRow
              title="Appearance"
              icon={Palette}
              onPress={() => router.push('/settings/appearance')}
            />
            <SettingRow
              title={
                update.available
                  ? `Download Eldor v${update.available.version}`
                  : 'App updates'
              }
              description={updateDescription}
              icon={RefreshCw}
              onPress={() => {
                if (update.available) downloadAppUpdate(update.available);
                else void checkForAppUpdate({ force: true, notify: true });
              }}
              last={!nativeFiles || update.notificationsAllowed}
            />
            {Boolean(nativeFiles) && !update.notificationsAllowed && (
              <SettingRow
                title="Update notifications"
                description="Allow Android to notify you when a new Eldor APK drops"
                icon={Bell}
                onPress={() => void enableUpdateNotifications()}
                last
              />
            )}
          </Surface>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centerText: { textAlign: 'center' },
  content: { paddingTop: space[5], paddingBottom: space[12], gap: space[5] },
  stats: {
    flexDirection: 'row',
    gap: space[2],
    borderBottomWidth: 1,
    borderBottomColor: color.border.subtle,
  },
  section: { gap: space[3] },
  rows: { paddingHorizontal: space[4] },
});
