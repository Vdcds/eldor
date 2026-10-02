import { useRouter } from 'expo-router';
import { BookOpen, Download, Palette } from 'lucide-react-native';
import { ScrollView, StyleSheet } from 'react-native';
import { Screen, SettingRow, Surface } from '@/components/primitives';
import { PageHeader } from '@/components/content/PageHeader';
import { space } from '@/theme';

export function SettingsScreen() {
  const router = useRouter();
  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <PageHeader
          title="Settings"
          eyebrow="Make it yours"
          description="Small adjustments for a more comfortable read."
          back
        />
        <Surface style={styles.rows}>
          <SettingRow
            title="Reading Preferences"
            description="Direction and reading defaults"
            icon={BookOpen}
            onPress={() => router.push('/settings/reader')}
          />
          <SettingRow
            title="Appearance"
            description="Warm paper and reader contrast"
            icon={Palette}
            onPress={() => router.push('/settings/appearance')}
          />
          <SettingRow
            title="On this device"
            description="Your local books and storage"
            icon={Download}
            onPress={() => router.push('/downloads')}
            last
          />
        </Surface>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: space[6], paddingBottom: space[12], gap: space[8] },
  rows: { paddingHorizontal: space[4] },
});
