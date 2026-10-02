import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Chip, AppText } from '@/components/primitives';
import { space } from '@/theme';

const interests = [
  'Manga',
  'Comics',
  'Books',
  'Docs',
  'Essays',
  'Fantasy',
  'Sci-Fi',
];

type Props = { onChange: (selected: string[]) => void };

export function ReadingInterests({ onChange }: Props) {
  const [selected, setSelected] = useState<string[]>(['Manga', 'Books']);
  function toggle(item: string) {
    const next = selected.includes(item)
      ? selected.filter((value) => value !== item)
      : [...selected, item];
    setSelected(next);
    onChange(next);
  }
  return (
    <View style={styles.section}>
      <AppText variant="h3">What do you like to read?</AppText>
      <View style={styles.options}>
        {interests.map((item) => (
          <Chip
            key={item}
            label={item}
            selected={selected.includes(item)}
            onPress={() => toggle(item)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: space[3] },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
});
