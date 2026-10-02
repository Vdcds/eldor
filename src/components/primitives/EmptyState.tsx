import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { BookOpen, type LucideIcon } from 'lucide-react-native';
import { color, radii, space } from '@/theme';
import { AppText } from './AppText';
import { AppButton } from './AppButton';

type Props = {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  illustration?: ReactNode;
  icon?: LucideIcon;
};

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  illustration,
  icon: Icon = BookOpen,
}: Props) {
  return (
    <View style={styles.root}>
      {illustration ?? (
        <View style={styles.emblem}>
          <Icon size={28} color={color.accent.primary} strokeWidth={1.5} />
        </View>
      )}
      <AppText variant="h2" style={styles.center}>
        {title}
      </AppText>
      <AppText variant="body" tone="secondary" style={styles.center}>
        {description}
      </AppText>
      {actionLabel && onAction && (
        <AppButton label={actionLabel} onPress={onAction} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[4],
    paddingHorizontal: space[6],
    paddingVertical: space[12],
  },
  emblem: {
    width: 72,
    height: 72,
    borderRadius: radii.xl,
    backgroundColor: color.background.surface,
    borderWidth: 1,
    borderColor: color.border.subtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space[2],
  },
  center: { textAlign: 'center' },
});
