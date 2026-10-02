import { Pressable, StyleSheet, View } from 'react-native';
import { ArrowRight } from 'lucide-react-native';
import { AppText } from '@/components/primitives';
import { color, space } from '@/theme';

type Props = { title: string; action?: string; onPress?: () => void };

export function SectionHeading({ title, action, onPress }: Props) {
  return (
    <View style={styles.row}>
      <AppText variant="h2" style={styles.title}>
        {title}
      </AppText>
      {action && onPress && (
        <Pressable
          accessibilityRole="button"
          onPress={onPress}
          style={styles.action}
        >
          <AppText variant="label" tone="brand">
            {action}
          </AppText>
          <ArrowRight size={18} color={color.accent.primary} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[2],
  },
  title: { flex: 1 },
  action: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
  },
});
