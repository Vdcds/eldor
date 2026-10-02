import { useEffect, useMemo, useRef, type CSSProperties } from 'react';
import { bookScript } from '../utils/bookDocument';
import type { BookWebViewProps } from './BookWebView.types';
import { color } from '@/theme';
export function BookWebView({
  source,
  css,
  night,
  lookup,
  onMessage,
}: BookWebViewProps) {
  const frame = useRef<HTMLIFrameElement>(null);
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
        ? `${source.html}<script>window.ReactNativeWebView={postMessage:value=>parent.postMessage({eldorReader:value},'*')};${bookScript(css, lookup)}</script>`
        : undefined,
    [source.html, css, lookup],
  );
  const frameStyle: CSSProperties = {
    flex: 1,
    width: '100%',
    height: '100%',
    border: 0,
    background: night ? color.background.reader : color.background.paper,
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
