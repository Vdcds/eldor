import { useState } from 'react';
import { useRouter } from 'expo-router';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Download,
  Play,
} from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, Divider, Surface } from '@/components/primitives';
import { color, radii, space } from '@/theme';

type Props = {
  number: number;
  storyId: string;
  chapters: string[];
  currentIndex: number;
  sectionLabel: string;
};

export function ChapterGroup({
  number,
  storyId,
  chapters,
  currentIndex,
  sectionLabel,
}: Props) {
  const [open, setOpen] = useState(number === 1);
  const router = useRouter();
  return (
    <Surface variant="outlined" style={styles.group}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${sectionLabel} ${number}`}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={styles.heading}
      >
        <View>
          <AppText variant="h3">
            {sectionLabel} {number}
          </AppText>
          <AppText variant="metadata" tone="secondary">
            {chapters.length} chapters ·{' '}
            {currentIndex >= 0 ? 'Reading now' : 'Not started'}
          </AppText>
        </View>
        {open ? (
          <ChevronDown size={20} color={color.text.secondary} />
        ) : (
          <ChevronRight size={20} color={color.text.secondary} />
        )}
      </Pressable>
      {open &&
        chapters.map((title, index) => {
          const current = index === currentIndex;
          const completed = currentIndex >= 0 && index < currentIndex;
          const previewDownloaded =
            storyId === 'ashen-road' && number === 1 && index === 5;
          return (
            <View key={title}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Chapter ${index + 1}, ${title}`}
                onPress={() =>
                  router.push({
                    pathname: '/reader/[documentId]',
                    params: { documentId: storyId },
                  })
                }
                style={(state) => [
                  styles.chapter,
                  current && styles.current,
                  state.pressed && styles.pressed,
                ]}
              >
                <View style={styles.icon}>
                  {completed ? (
                    <Check size={17} color={color.accent.primary} />
                  ) : current ? (
                    <Play size={16} color={color.accent.primary} />
                  ) : previewDownloaded ? (
                    <Download size={16} color={color.text.secondary} />
                  ) : (
                    <AppText variant="metadata" tone="secondary">
                      {index + 1}
                    </AppText>
                  )}
                </View>
                <View style={styles.copy}>
                  <AppText variant="label">
                    {index + 1}. {title}
                  </AppText>
                  <AppText variant="metadata" tone="secondary">
                    {current
                      ? 'CURRENT'
                      : completed
                        ? 'Completed'
                        : previewDownloaded
                          ? 'Preview: downloaded'
                          : 'Unread'}
                  </AppText>
                </View>
              </Pressable>
              {index < chapters.length - 1 && <Divider />}
            </View>
          );
        })}
    </Surface>
  );
}

const styles = StyleSheet.create({
  group: { overflow: 'hidden' },
  heading: {
    minHeight: 70,
    padding: space[4],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chapter: {
    minHeight: 68,
    paddingHorizontal: space[4],
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  },
  current: { backgroundColor: color.background.primary },
  pressed: { opacity: 0.7 },
  icon: {
    width: 30,
    height: 30,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: { gap: space[1] },
});
