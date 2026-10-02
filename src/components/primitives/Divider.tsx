import { StyleSheet, View } from 'react-native';
import { color } from '@/theme';

export function Divider() {
  return <View accessibilityRole="none" style={styles.line} />;
}

const styles = StyleSheet.create({
  line: { height: 1, backgroundColor: color.border.subtle },
});
