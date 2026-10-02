import { X } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { space } from '@/theme';
import { AppText } from './AppText';
import { IconButton } from './IconButton';

type Props = { title: string; onClose: () => void };

export function BottomSheetHeader({ title, onClose }: Props) {
  return (
    <View style={styles.row}>
      <AppText variant="h2" style={styles.title}>
        {title}
      </AppText>
      <IconButton icon={X} label="Close" onPress={onClose} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: space[3],
  },
  title: { flex: 1 },
});
