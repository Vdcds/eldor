import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { AppText, IconButton } from '@/components/primitives';
import { layout, space } from '@/theme';

type Props = {
  title: string;
  back?: boolean;
  eyebrow?: string;
  description?: string;
  centered?: boolean;
};

export function PageHeader({
  title,
  back = false,
  eyebrow,
  description,
  centered = false,
}: Props) {
  const router = useRouter();
  return (
    <View style={styles.root}>
      {back && (
        <IconButton
          icon={ArrowLeft}
          label="Back"
          onPress={() => router.back()}
        />
      )}
      <View style={[styles.copy, centered && styles.centered]}>
        {eyebrow && (
          <AppText variant="eyebrow" tone="brand">
            {eyebrow}
          </AppText>
        )}
        <AppText variant="h1" style={centered && styles.centerText}>
          {title}
        </AppText>
        {description && (
          <AppText
            variant="bodySmall"
            tone="secondary"
            style={centered && styles.centerText}
          >
            {description}
          </AppText>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  centered: { alignItems: 'center' },
  centerText: { textAlign: 'center' },
  root: {
    flexShrink: 1,
    minHeight: layout.minTouchTarget,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space[2],
  },
  copy: { flex: 1, gap: space[1], paddingTop: space[1] },
});
