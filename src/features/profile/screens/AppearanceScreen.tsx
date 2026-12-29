import { Image } from 'expo-image';
import { ScrollView, StyleSheet, Switch, View } from 'react-native';
import { AppText, Screen, Surface } from '@/components/primitives';
import { PageHeader } from '@/components/content/PageHeader';
import { setPreferences, useLibrary } from '@/services/localLibrary';
import { color, radii, space } from '@/theme';

export function AppearanceScreen() {
  const { state } = useLibrary();
  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <PageHeader
          title="Appearance"
          eyebrow="The atmosphere"
          description="Charcoal, quiet blue, and artwork in focus."
          back
        />
        <Image
          source={require('../../../../assets/runtime/default-cover.jpg')}
          contentFit="cover"
          style={styles.artwork}
        />
        <Surface style={styles.option}>
          <View style={styles.swatch} />
          <View style={styles.copy}>
            <AppText variant="h3">Omarchy night</AppText>
            <AppText variant="bodySmall" tone="secondary">
              Sharp edges and terminal-inspired type.
            </AppText>
          </View>
          <AppText variant="label" tone="brand">
            Active
          </AppText>
        </Surface>
        <Surface style={styles.option}>
          <View style={styles.darkSwatch} />
          <View style={styles.copy}>
            <AppText variant="h3">Reader themes</AppText>
            <AppText variant="bodySmall" tone="secondary">
              Choose paper, warm sepia, night, or OLED black in reading
              preferences.
            </AppText>
          </View>
        </Surface>
        <Surface style={styles.option}>
          <View style={styles.copy}>
            <AppText variant="h3">Sample shelf preview</AppText>
            <AppText variant="bodySmall" tone="secondary">
              Show the sample shelf toggle in Library even after importing
              books.
            </AppText>
          </View>
          <Switch
            accessibilityLabel="Sample shelf preview"
            value={Boolean(state.preferences.showSampleShelf)}
            onValueChange={(showSampleShelf) =>
              void setPreferences({ showSampleShelf })
            }
            trackColor={{
              true: color.accent.muted,
              false: color.border.subtle,
            }}
            thumbColor={color.accent.primary}
          />
        </Surface>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: space[6], paddingBottom: space[12], gap: space[5] },
  artwork: { width: '100%', height: 190, borderRadius: radii.lg },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    padding: space[4],
  },
  swatch: {
    width: 36,
    height: 36,
    borderRadius: radii.sm,
    backgroundColor: color.background.primary,
    borderColor: color.border.subtle,
    borderWidth: 1,
  },
  darkSwatch: {
    width: 36,
    height: 36,
    borderRadius: radii.sm,
    backgroundColor: color.background.paper,
  },
  copy: { flex: 1, gap: space[1] },
});
