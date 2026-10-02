import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { ArrowRight } from 'lucide-react-native';
import { AppButton, AppText, Screen } from '@/components/primitives';
import { BrandMark } from '@/components/brand/BrandMark';
import { color, layout, radii, space } from '@/theme';

export function WelcomeScreen() {
  const router = useRouter();
  return (
    <Screen padded={false}>
      <View style={styles.artwork}>
        <Image
          source={require('../../../../assets/runtime/eldor-vista.jpg')}
          contentFit="cover"
          style={styles.image}
          accessibilityLabel="A reader and cat overlooking a mountain castle"
        />
      </View>
      <View style={styles.footer}>
        <BrandMark compact />
        <AppText variant="display" style={styles.title}>
          One place. Every story.
        </AppText>
        <AppText tone="secondary" style={styles.description}>
          A calmer home for everything you love to read.
        </AppText>
        <AppButton
          label="Begin reading"
          trailing={<ArrowRight color={color.text.onAccent} size={20} />}
          onPress={() => router.push('/preferences')}
        />
        <AppButton
          label="I already have a library"
          variant="ghost"
          onPress={() => router.push('/import')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  artwork: { flex: 1, minHeight: 260, overflow: 'hidden' },
  image: { width: '100%', height: '100%' },
  footer: {
    backgroundColor: color.background.surface,
    marginTop: -space[6],
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    paddingHorizontal: layout.pagePadding,
    paddingTop: space[6],
    paddingBottom: space[5],
    gap: space[3],
  },
  title: { marginTop: space[2] },
  description: { marginBottom: space[3] },
});
