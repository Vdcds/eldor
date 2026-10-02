import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { color, layout, space } from '@/theme';
import { AppText } from './AppText';
import { Divider } from './Divider';

type Props = {
  title: string;
  description?: string;
  icon: LucideIcon;
  onPress: () => void;
  last?: boolean;
};

export function SettingRow({
  title,
  description,
  icon: Icon,
  onPress,
  last = false,
}: Props) {
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        onPress={onPress}
        style={styles.row}
      >
        <Icon size={22} color={color.text.primary} strokeWidth={1.8} />
        <View style={styles.copy}>
          <AppText variant="label">{title}</AppText>
          {description && (
            <AppText variant="bodySmall" tone="secondary">
              {description}
            </AppText>
          )}
        </View>
        <ChevronRight size={20} color={color.text.secondary} />
      </Pressable>
      {!last && <Divider />}
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: layout.libraryRowMinHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[4],
    paddingVertical: space[4],
  },
  copy: { flex: 1, gap: space[1] },
});
