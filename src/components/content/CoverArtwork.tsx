import { useState } from 'react';
import { Image } from 'expo-image';
import { BookOpen, Headphones } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/primitives/AppText';
import { color, radii, space } from '@/theme';

type Props = {
  uri?: string;
  source?: number;
  title: string;
  audio?: boolean;
  caption?: boolean;
};

export function CoverArtwork(props: Props) {
  // Reset failed-image state if the imported artwork is replaced.
  return (
    <Artwork key={`${props.uri ?? ''}:${props.source ?? ''}`} {...props} />
  );
}
function Artwork({ uri, source, title, audio = false, caption = true }: Props) {
  const [failed, setFailed] = useState(false);
  const fallback = failed || (!uri && !source);
  const Icon = audio ? Headphones : BookOpen;
  return (
    <View style={styles.root}>
      <Image
        source={
          fallback
            ? require('../../../assets/runtime/default-cover.jpg')
            : (source ?? { uri })
        }
        contentFit="cover"
        style={styles.image}
        accessibilityLabel={`${title} ${fallback ? 'default artwork' : 'cover'}`}
        onError={() => setFailed(true)}
        transition={170}
      />
      {fallback && caption && (
        <View style={styles.caption}>
          <Icon size={14} color={color.text.inverse} strokeWidth={1.5} />
          <AppText
            variant="bodySmall"
            tone="inverse"
            numberOfLines={2}
            style={styles.title}
          >
            {title}
          </AppText>
        </View>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    backgroundColor: color.background.reader,
    borderRadius: radii.sm,
  },
  image: { width: '100%', height: '100%' },
  caption: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: space[2],
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    backgroundColor: color.reader.coverScrim,
  },
  title: { flex: 1, fontSize: 12, lineHeight: 16 },
});
