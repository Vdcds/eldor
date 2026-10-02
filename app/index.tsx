import { Redirect } from 'expo-router';
import { useLibrary } from '@/services/localLibrary';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { AppText } from '@/components/primitives';
import { BrandMark } from '@/components/brand/BrandMark';
import { color, space } from '@/theme';

export default function EntryRoute() {
  const { loaded, state } = useLibrary();
  const destination = state.onboarded ? '/home' : '/welcome';

  if (!loaded)
    return (
      <View style={styles.loading}>
        <StatusBar style="light" />
        <BrandMark compact light />
        <View style={styles.progress}>
          <ActivityIndicator color={color.accent.gold} />
          <AppText variant="bodySmall" tone="inverse">
            Opening your library…
          </AppText>
        </View>
      </View>
    );
  return <Redirect href={destination} />;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[5],
    backgroundColor: color.background.primary,
  },
  progress: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
});
