import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { color, layout } from '@/theme';

type Props = {
  children: ReactNode;
  edges?: Edge[];
  padded?: boolean;
  reader?: boolean;
  contentStyle?: ViewStyle;
};

export function Screen({
  children,
  edges = ['top', 'bottom'],
  padded = true,
  reader = false,
  contentStyle,
}: Props) {
  return (
    <SafeAreaView edges={edges} style={[styles.root, reader && styles.reader]}>
      <View
        style={[
          styles.content,
          reader && styles.readerContent,
          padded && styles.padded,
          contentStyle,
        ]}
      >
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.background.primary },
  reader: { backgroundColor: color.background.reader },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: layout.contentMaxWidth,
    alignSelf: 'center',
  },
  readerContent: { maxWidth: '100%' },
  padded: { paddingHorizontal: layout.pagePadding },
});
