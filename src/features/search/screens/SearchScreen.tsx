import { StyleSheet, View } from 'react-native';
import { Screen } from '@/components/primitives';
import { PageHeader } from '@/components/content/PageHeader';
import { LibraryShelf } from '@/features/library/components/LibraryShelf';
import { space } from '@/theme';
export function SearchScreen() {
  return (
    <Screen>
      <View style={styles.header}>
        <PageHeader title="Search" />
      </View>
      <LibraryShelf search />
    </Screen>
  );
}
const styles = StyleSheet.create({ header: { paddingTop: space[4] } });
