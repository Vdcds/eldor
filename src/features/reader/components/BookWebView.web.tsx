import { useEffect, useMemo, useRef, type CSSProperties } from 'react';
import { bookScript } from '../utils/bookDocument';
import type { BookWebViewProps } from './BookWebView.types';
import { readerSurfaceTheme } from '@/theme';
export function BookWebView({
  source,
  css,
  theme,
  lookup,
  initialScrollRatio = 0,
  onMessage,
}: BookWebViewProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const surface = readerSurfaceTheme(theme);
  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (
        event.source === frame.current?.contentWindow &&
        typeof event.data?.eldorReader === 'string'
      )
        onMessage(event.data.eldorReader);
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [onMessage]);
  const document = useMemo(
    () =>
      source.html
        ? `${source.html}<script>window.ReactNativeWebView={postMessage:value=>parent.postMessage({eldorReader:value},'*')};${bookScript(css, lookup, initialScrollRatio)}</script>`
        : undefined,
    [source.html, css, lookup, initialScrollRatio],
  );
  const frameStyle: CSSProperties = {
    flex: 1,
    width: '100%',
    height: '100%',
    border: 0,
    background: surface.background,
  };
  return (
    <iframe
      ref={frame}
      title="Reading text"
      sandbox="allow-scripts"
      srcDoc={document}
      src={document ? undefined : source.uri}
      style={frameStyle}
    />
  );
}
