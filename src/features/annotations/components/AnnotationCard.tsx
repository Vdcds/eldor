import { useRouter } from 'expo-router';
import { Bookmark, Highlighter, NotebookPen } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, Surface } from '@/components/primitives';
import { color, space } from '@/theme';

export type Annotation = {
  id: string;
  type: 'Note' | 'Highlight' | 'Bookmark';
  title: string;
  location: string;
  excerpt: string;
  date: string;
  storyId: string;
};

const icon = { Note: NotebookPen, Highlight: Highlighter, Bookmark };

export function AnnotationCard({ item }: { item: Annotation }) {
  const router = useRouter();
  const Icon = icon[item.type];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${item.type.toLowerCase()} in ${item.title}`}
      onPress={() =>
        router.push({
          pathname: '/reader/[documentId]',
          params: { documentId: item.storyId },
        })
      }
      style={(state) => state.pressed && styles.pressed}
    >
      <Surface variant="outlined" style={styles.card}>
        <View style={styles.top}>
          <View style={styles.badge}>
            <Icon size={16} color={color.accent.primary} />
            <AppText variant="metadata" tone="brand">
              {item.type}
            </AppText>
          </View>
          <AppText variant="metadata" tone="secondary">
            {item.date}
          </AppText>
        </View>
        <AppText variant="h3">{item.title}</AppText>
        <AppText variant="metadata" tone="secondary">
          {item.location}
        </AppText>
        <AppText variant="bodySmall">“{item.excerpt}”</AppText>
      </Surface>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.75 },
  card: { padding: space[4], gap: space[2] },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badge: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
});
