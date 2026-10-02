import { Link, Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppText, Screen } from '@/components/primitives';
import { space } from '@/theme';

export default function NotFound() {
  return (
    <Screen>
      <Stack.Screen options={{ title: 'Page not found' }} />
      <View style={styles.content}>
        <AppText variant="h1">This page has wandered off.</AppText>
        <Link href="/">
          <AppText variant="button" tone="brand">
            Return home
          </AppText>
        </Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, justifyContent: 'center', gap: space[4] },
});
