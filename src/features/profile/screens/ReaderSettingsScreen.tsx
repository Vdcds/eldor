import { ScrollView, StyleSheet } from 'react-native';
import { Screen } from '@/components/primitives';
import { PageHeader } from '@/components/content/PageHeader';
import { ReadingPreferences } from '../components/ReadingPreferences';
import { space } from '@/theme';
export function ReaderSettingsScreen() {
  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <PageHeader
          title="Reading"
          eyebrow="Your pace"
          description="Tune the pages to the way you like to read."
          back
        />
        <ReadingPreferences />
      </ScrollView>
    </Screen>
  );
}
const styles = StyleSheet.create({
  content: { paddingTop: space[6], paddingBottom: space[12], gap: space[8] },
});
