import { font, readerSurfaceTheme } from '@/theme';
import type {
  LineHeightPreset,
  MarginPreset,
  ProseFont,
  ReaderTheme,
} from '@/types/library';

export type BookStyleOptions = {
  size: number;
  theme: ReaderTheme;
  top: number;
  bottom: number;
  lineHeight?: LineHeightPreset;
  margins?: MarginPreset;
  proseFont?: ProseFont;
};

export function lineHeightScale(preset: LineHeightPreset = 'comfortable') {
  switch (preset) {
    case 'compact':
      return 1.45;
    case 'relaxed':
      return 1.95;
    case 'comfortable':
    default:
      return 1.7;
  }
}

export function marginMetrics(preset: MarginPreset = 'balanced') {
  switch (preset) {
    case 'narrow':
      return { horizontal: 16, maxWidthPx: 720, maxWidthRem: 44 };
    case 'wide':
      return { horizontal: 36, maxWidthPx: 540, maxWidthRem: 32 };
    case 'balanced':
    default:
      return { horizontal: 24, maxWidthPx: 640, maxWidthRem: 38 };
  }
}

export function webFontStack(proseFont: ProseFont = 'serif') {
  switch (proseFont) {
    case 'sans':
      return "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    case 'mono':
      return "ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace";
    case 'serif':
    default:
      return "Georgia, 'Times New Roman', serif";
  }
}

export function nativeProseFont(proseFont: ProseFont = 'serif') {
  switch (proseFont) {
    case 'sans':
      return font.uiRegular;
    case 'mono':
      return font.monoRegular;
    case 'serif':
    default:
      return font.displayMedium;
  }
}

export function bookParagraphs(text = '') {
  return text
    .replace(/\r/g, '')
    .replace(/([\p{L}])-\n([\p{Ll}])/gu, '$1$2')
    .split(/\n\s*\n/)
    .map((value) => value.replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}
export function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
export function bookStyles({
  size,
  theme,
  top,
  bottom,
  lineHeight = 'comfortable',
  margins = 'balanced',
  proseFont = 'serif',
}: BookStyleOptions) {
  const surface = readerSurfaceTheme(theme);
  const leading = lineHeightScale(lineHeight);
  const metrics = marginMetrics(margins);
  const stack = webFontStack(proseFont);
  return `
    html { background: ${surface.background} !important; color: ${surface.ink} !important; -webkit-text-size-adjust: 100%; }
    body { box-sizing: border-box !important; background: ${surface.background} !important; color: ${surface.ink} !important; font: ${size}px/${leading} ${stack} !important; width: 100% !important; max-width: ${metrics.maxWidthRem}rem !important; margin: 0 auto !important; padding: ${top}px ${metrics.horizontal}px ${bottom}px !important; overflow-wrap: break-word; }
    body * { box-sizing: border-box; color: inherit !important; background-color: transparent !important; max-width: 100% !important; }
    p, li { font-size: 1em !important; line-height: ${leading} !important; margin: 0 0 1em !important; text-align: left !important; }
    h1,h2,h3,h4,h5,h6 { font-family: ${stack} !important; line-height: 1.3 !important; margin: 1.5em 0 .7em !important; color: ${surface.ink} !important; }
    h1 { font-size: 1.3em !important; text-align: center; } h2 { font-size: 1.25em !important; }
    img,svg { height: auto !important; display: block; margin: 1em auto; } pre { white-space: pre-wrap; } table { width: 100%; }
    a { color: ${surface.muted} !important; } .eldor-heading { text-align: center; margin-bottom: 2em; }
    .eldor-heading h1 { margin: .7em 0 !important; } .eldor-location { font: 12px/1.6 sans-serif !important; color: ${surface.muted} !important; }
    .eldor-word { -webkit-touch-callout: none; } ::selection { background: ${surface.selection}; }
  `;
}
export function pdfBookDocument(
  text: string,
  title: string,
  index: number,
  count: number,
) {
  const words = (value: string) =>
    value
      .split(/([\p{L}\p{N}][\p{L}\p{N}'’-]*)/gu)
      .map((part, index) =>
        index % 2
          ? `<span class="eldor-word" data-word="${escapeHtml(part)}">${escapeHtml(part)}</span>`
          : escapeHtml(part),
      )
      .join('');
  const paragraphs = bookParagraphs(text)
    .map((value) => `<p>${words(value)}</p>`)
    .join('');
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><main><header class="eldor-heading"><div class="eldor-location">Page ${index + 1} of ${count}</div>${index === 0 ? `<h1>${escapeHtml(title)}</h1>` : ''}</header>${paragraphs || '<p>No readable text on this page. Switch to Original pages in Options.</p>'}</main></body></html>`;
}
// Idempotent: Android can run the before-load injection before document.head exists.
// Install again after load, and update only the style when font/theme changes.
export function bookScript(css: string, lookup: boolean, initialScroll = 0) {
  const clampedScroll = Math.max(
    0,
    Math.min(1, Number.isFinite(initialScroll) ? initialScroll : 0),
  );
  return `(() => {
    function install() {
      if (!document.head || !document.body) return;
      let viewport = document.querySelector('meta[name="viewport"]');
      if (!viewport) { viewport=document.createElement('meta'); viewport.name='viewport'; document.head.appendChild(viewport); }
      viewport.content='width=device-width,initial-scale=1';
      let style=document.getElementById('eldor-reader-style');
      if (!style) { style=document.createElement('style'); style.id='eldor-reader-style'; document.head.appendChild(style); }
      style.textContent=${JSON.stringify(css)};
      if (window.eldorReaderInstalled) return;
      window.eldorReaderInstalled=true;
      let timer, scrollTimer, held=false, startX=0, startY=0, moved=false, readyToReport=${clampedScroll <= 0};
      const post = value => window.ReactNativeWebView && window.ReactNativeWebView.postMessage(value);
      const wordElement = target => target instanceof Element ? target.closest('[data-word]') : null;
      const restoreScroll = () => {
        if (${clampedScroll} <= 0) { readyToReport = true; return; }
        const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        if (max > 0) window.scrollTo(0, Math.round(max * ${clampedScroll}));
        readyToReport = true;
      };
      if (${clampedScroll} > 0) {
        requestAnimationFrame(() => requestAnimationFrame(restoreScroll));
        window.addEventListener('load', restoreScroll, { once: true });
      }
      window.addEventListener('scroll', () => {
        if (!readyToReport) return;
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(() => {
          const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
          const ratio = max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0;
          post(JSON.stringify({ type: 'scroll', ratio }));
        }, 200);
      }, { passive: true });
      document.addEventListener('touchstart', event => {
        const touch=event.touches[0]; startX=touch.clientX; startY=touch.clientY; moved=false; held=false;
        const word=${lookup} && wordElement(event.target);
        if (word) timer=setTimeout(() => { held=true; post(JSON.stringify({type:'lookup',word:word.dataset.word})); },560);
      },{passive:true});
      document.addEventListener('touchmove', event => { const touch=event.touches[0]; if(Math.abs(touch.clientX-startX)+Math.abs(touch.clientY-startY)>10) {moved=true;clearTimeout(timer);} },{passive:true});
      document.addEventListener('touchend', () => clearTimeout(timer),{passive:true});
      document.addEventListener('touchcancel', () => {clearTimeout(timer);moved=true;},{passive:true});
      document.addEventListener('click', event => {
        if (!held && !moved && !(event.target instanceof Element && event.target.closest('a')) && !window.getSelection()?.toString()) post('toggle-chrome');
        held=false; moved=false;
      });
    }
    if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',install,{once:true});
    install();
  })(); true;`;
}
