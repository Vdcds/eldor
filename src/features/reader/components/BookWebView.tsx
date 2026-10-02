import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { AppButton, AppText } from '@/components/primitives';
import { color, space } from '@/theme';
import { bookScript } from '../utils/bookDocument';
import type { BookWebViewProps } from './BookWebView.types';

export function BookWebView({
  source,
  css,
  night,
  lookup,
  onMessage,
}: BookWebViewProps) {
  const ref = useRef<WebView>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const script = bookScript(css, lookup);
  useEffect(() => {
    ref.current?.injectJavaScript(script);
  }, [script]);
  return (
    <View style={[styles.root, night ? styles.night : styles.paper]}>
      <WebView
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
          <ActivityIndicator
            color={night ? color.accent.primary : color.text.paper}
          />
        </View>
      )}
      {error && (
        <View style={styles.error}>
          <AppText tone={night ? 'reader' : 'paper'}>{error}</AppText>
          <AppButton label="Retry page" onPress={() => ref.current?.reload()} />
        </View>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1 },
  web: { flex: 1, backgroundColor: color.transparent },
  night: { backgroundColor: color.background.reader },
  paper: { backgroundColor: color.background.paper },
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
});
