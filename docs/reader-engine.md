# Reader engine

`createReaderAdapter` exposes sections and section summaries from Eldor’s local native file module, caches adjacent section promises, and releases distant entries. `useReader` clamps navigation, rejects stale loads and saves progress. Image pages and reflowable text have separate rendering components; the reader remains outside the application tab shell.

`ZoomPage` renders image sequences, CBZ/CBR pages and faithful page images with Reanimated pinch/pan and double-tap zoom. `pageFitTransform` computes fit-page or fit-width transforms; tall landscape pages begin at the top within their pan bounds. Normal edge taps and swipes respect LTR/RTL. Vertical mode uses the windowed continuous renderer.

## Artwork mode

The user-requested Artwork mode replaces Bubble Zoom. `useArtworkMode` owns state, Android hardware back, blur/unmount cleanup and actionable orientation failures. The orientation service serializes native locks through Expo ScreenOrientation: landscape in Artwork, portrait on exit. The application configuration supports landscape while the root initializes the shell in portrait. Web does not request an orientation lock.

Artwork starts with hidden chrome and width fitting. Tap or accessibility-activate the page to reveal the compact controls. Fit page shows the full composition, Fit width permits vertical panning, and Previous/Next retain saved reading progress. Exit restores normal fitting. No region overlay, dialogue marking or bubble hint is rendered; old region records remain intact in local state.

Text/EPUB and extractable PDF passages use `BookPage`, a narrow serif column with paper/night controls. Source PDFs without useful extracted text keep faithful page images and can use Artwork mode. Audio has a separate player and listening position persistence.

Native orientation APIs follow [Expo ScreenOrientation](https://docs.expo.dev/versions/latest/sdk/screen-orientation/). Browser viewport checks cannot verify a physical device’s rotation or Android gesture behavior.

## PDF views, Focus and enhancement

Reader Options → PDF view selects Readable text or Original pages. Original pages bypass extracted passages and render from the private source PDF; switching retains the source-page index and bookmarks. Scanned PDFs fall back to page images. Existing PDFs without extracted passages need re-importing to enable readable text, but Original pages works immediately. New imports preserve detected paragraph breaks. Readable text cannot reconstruct complex columns or text from scans; choose Original pages for those layouts.

PDF page navigation opens the in-reader picker with nearby previews and a direct numbered jump. Chapter/page components reset scroll when the section or requested start changes. The native WebView bridge waits for the DOM and retries installation after load; touch movement/selection prevents accidental chrome toggles, while long-pressing an extracted word starts a web lookup.

Focus → tap a speech bubble/detail → pinch or drag as needed. Whole page resets the transform; Exit focus, hardware back and accessibility escape return to normal reading. This is manual magnification, not OCR or automatic panel/bubble detection. Double-tap magnification centers the selected point and respects page bounds. Artwork remains the landscape viewing option.

Page appearance selects Original, Clarity or Ink. Processing uses bounded private caches and never modifies the imported source or performs network calls. Clarity mildly sharpens edges and boosts contrast; Ink is monochrome with stronger contrast. This can improve legibility but cannot recover missing detail from low-resolution scans. The choices currently last for the reader session.
