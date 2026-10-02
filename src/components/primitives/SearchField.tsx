import { Search, X } from 'lucide-react-native';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { color, font, layout, radii, space } from '@/theme';

type Props = Omit<TextInputProps, 'value' | 'onChangeText'> & {
  value: string;
  onChangeText: (value: string) => void;
};

export function SearchField({
  value,
  onChangeText,
  placeholder = 'Search your library',
  ...rest
}: Props) {
  return (
    <View style={styles.root}>
      <Search size={20} color={color.text.secondary} strokeWidth={1.8} />
      <TextInput
        accessibilityLabel={placeholder}
        autoCapitalize="none"
        returnKeyType="search"
        placeholder={placeholder}
        placeholderTextColor={color.text.secondary}
        value={value}
        onChangeText={onChangeText}
        {...rest}
        style={styles.input}
      />
      {value.length > 0 && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          onPress={() => onChangeText('')}
          style={styles.clear}
        >
          <X size={18} color={color.text.secondary} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    height: layout.searchFieldHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingLeft: space[4],
    paddingRight: space[2],
    borderRadius: radii.md,
    backgroundColor: color.background.surface,
    borderWidth: 1,
    borderColor: color.border.subtle,
  },
  input: {
    flex: 1,
    fontFamily: font.uiRegular,
    fontSize: 16,
    color: color.text.primary,
    height: '100%',
  },
  clear: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
