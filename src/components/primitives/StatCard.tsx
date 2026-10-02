import { StyleSheet, View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { color, space } from '@/theme';
import { AppText } from './AppText';

type Props = { value: string | number; label: string; icon: LucideIcon };

export function StatCard({ value, label, icon: Icon }: Props) {
  return (
    <View style={styles.card}>
      <Icon size={20} color={color.accent.primary} strokeWidth={1.7} />
      <View style={styles.copy}>
        <AppText variant="h2" style={styles.center}>
          {value}
        </AppText>
        <AppText variant="metadata" tone="secondary" style={styles.center}>
          {label}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    alignItems: 'center',
    gap: space[2],
    paddingVertical: space[4],
  },
  copy: { alignItems: 'center' },
  center: { textAlign: 'center' },
});
