import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { AppButton, AppText } from '@/components/primitives';
import { color, readerSurfaceTheme, space } from '@/theme';
import { bookScript } from '../utils/bookDocument';
import type { BookWebViewProps } from './BookWebView.types';

export function BookWebView({
  source,
  css,
  theme,
  lookup,
  initialScrollRatio = 0,
  onMessage,
}: BookWebViewProps) {
  const ref = useRef<WebView<object>>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const surface = readerSurfaceTheme(theme);
  const script = bookScript(css, lookup, initialScrollRatio);
  useEffect(() => {
    ref.current?.injectJavaScript(script);
  }, [script]);
  return (
    <View style={[styles.root, { backgroundColor: surface.background }]}>
      <WebView<object>
        ref={ref}
        source={source}
        style={styles.web}
        javaScriptEnabled
        domStorageEnabled={false}
        allowFileAccess
        allowFileAccessFromFileURLs
        allowUniversalAccessFromFileURLs={false}
        originWhitelist={['file://*', 'about:*']}
        onShouldStartLoadWithRequest={(request) =>
          Boolean(source.html) || request.url.split('#')[0] === source.uri
        }
        injectedJavaScriptBeforeContentLoaded={script}
        injectedJavaScript={script}
        onLoadStart={() => {
          setLoading(true);
          setError('');
        }}
        onLoadEnd={() => {
          setLoading(false);
          ref.current?.injectJavaScript(script);
        }}
        onError={() => {
          setLoading(false);
          setError(
            'This page could not open. Try again, or choose Original pages for a PDF.',
          );
        }}
        onMessage={(event) => onMessage(event.nativeEvent.data)}
        setSupportMultipleWindows={false}
        mixedContentMode="never"
        textZoom={100}
      />
      {loading && (
        <View pointerEvents="none" style={styles.loading}>
          <ActivityIndicator color={surface.accent} />
        </View>
      )}
      {error && (
        <View style={styles.error}>
          <AppText style={[styles.errorText, { color: surface.ink }]}>
            {error}
          </AppText>
          <AppButton label="Retry page" onPress={() => ref.current?.reload()} />
        </View>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1 },
  web: { flex: 1, backgroundColor: color.transparent },
  loading: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: {
    position: 'absolute',
    top: '35%',
    left: space[6],
    right: space[6],
    gap: space[4],
  },
  errorText: { textAlign: 'center' },
});
