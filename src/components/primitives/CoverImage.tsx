import { StyleSheet, View } from 'react-native';
import { layout } from '@/theme';
import { CoverArtwork } from '../content/CoverArtwork';

export function CoverImage({
  uri,
  source,
  label,
}: {
  uri?: string;
  source?: number;
  label: string;
}) {
  return (
    <View style={styles.root}>
      <CoverArtwork uri={uri} source={source} title={label} caption={false} />
    </View>
  );
}
const styles = StyleSheet.create({
  root: { width: '100%', aspectRatio: layout.coverAspectRatio },
});
