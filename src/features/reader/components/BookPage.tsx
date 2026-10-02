import { useMemo, useRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/primitives';
import { useLibrary } from '@/services/localLibrary';
import type { ReaderSection } from '@/types/library';
import { color, font, space } from '@/theme';
import {
  bookParagraphs,
  bookStyles,
  pdfBookDocument,
} from '../utils/bookDocument';
import { BookWebView } from './BookWebView';

type Props = {
  section: ReaderSection;
  index: number;
  count: number;
  title: string;
  onChromeToggle: () => void;
  searchablePdf: boolean;
  onWordLookup: (word: string) => void;
};
export function BookPage({
  section,
  index,
  count,
  title,
  onChromeToggle,
  searchablePdf,
  onWordLookup,
}: Props) {
  const { state } = useLibrary();
  const insets = useSafeAreaInsets();
  const night = state.preferences.theme === 'night';
  const size = state.preferences.fontSize;
  const top = insets.top + space[16] + space[6],
    bottom = insets.bottom + space[16] + space[16] + space[6];
  const touch = useRef({ x: 0, y: 0, at: 0 });
  const source = useMemo(
    () =>
      searchablePdf
        ? { html: pdfBookDocument(section.text ?? '', title, index, count) }
        : { uri: section.uri },
    [searchablePdf, section.text, section.uri, title, index, count],
  );
  const css = bookStyles(size, night, top, bottom);
  if (searchablePdf || section.kind === 'html')
    return (
      <BookWebView
        source={source}
        css={css}
        night={night}
        lookup={searchablePdf}
        onMessage={(message) => {
          if (message === 'toggle-chrome') {
            onChromeToggle();
            return;
          }
          try {
            const value = JSON.parse(message) as {
              type?: string;
              word?: string;
            };
            if (value.type === 'lookup' && value.word) onWordLookup(value.word);
          } catch {
            /* Ignore document messages outside the reader bridge. */
          }
        }}
      />
    );
  return (
    <ScrollView
      style={night ? styles.night : styles.paper}
      contentContainerStyle={[
        styles.content,
        { paddingTop: top, paddingBottom: bottom },
      ]}
      showsVerticalScrollIndicator={false}
      onTouchStart={(event) => {
        touch.current = {
          x: event.nativeEvent.pageX,
          y: event.nativeEvent.pageY,
          at: Date.now(),
        };
      }}
      onTouchEnd={(event) => {
        if (
          Date.now() - touch.current.at < 300 &&
          Math.abs(event.nativeEvent.pageX - touch.current.x) +
            Math.abs(event.nativeEvent.pageY - touch.current.y) <
            10
        )
          onChromeToggle();
      }}
    >
      <View style={styles.heading}>
        <AppText variant="metadata" tone={night ? 'reader' : 'paperSecondary'}>
          Chapter {index + 1} of {count}
        </AppText>
        <AppText
          variant="h2"
          tone={night ? 'reader' : 'paper'}
          style={styles.title}
        >
          {section.title || `Chapter ${index + 1}`}
        </AppText>
      </View>
      <View style={styles.prose}>
        {bookParagraphs(section.text).map((value, i) => (
          <AppText
            key={i}
            selectable
            tone={night ? 'reader' : 'paper'}
            style={[
              styles.paragraph,
              { fontSize: size, lineHeight: size * 1.7 },
            ]}
          >
            {value}
          </AppText>
        ))}
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  paper: { flex: 1, backgroundColor: color.background.paper },
  night: { flex: 1, backgroundColor: color.background.reader },
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: space[6],
  },
  heading: { alignItems: 'center', gap: space[3], marginBottom: space[8] },
  title: { textAlign: 'center', fontFamily: font.displaySemiBold },
  prose: { gap: space[4] },
  paragraph: { fontFamily: font.displayMedium },
});
