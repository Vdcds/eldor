# Eldor design system

The latest user-requested Omarchy direction supersedes the master plan’s original palette and September 30’s blue-and-vellum pass. Supplied reference PNGs remain untouched.

## Color

Charcoal `#1A1B26`, lifted charcoal `#24283B`, selection `#2D3449`, slate borders `#414868`, quiet blue `#9AAED2`, and pale ink `#C0CAF5` give the shell an Omarchy/Tokyo Night atmosphere. Selected chips use a tinted surface and blue outline, without a bright filled highlight. Primary buttons use blue with dark ink. Progress, bookmarks and reader controls use blue/silver; there are no yellow UI accents. The historical `accent.gold` compatibility alias now maps to silver. All components consume semantic tokens.

The reader uses deeper charcoal `#13141C`. Optional paper prose retains a separate `#E8E6DF` surface with dark `#303442` ink, independent of the dark application shell. Paper controls use dark ink for contrast.

## Typography and layout

Bundled JetBrains Mono 400/500 supplies the wordmark, major headings and metadata, grounding the terminal-inspired style. DM Sans 400/500/600/700 keeps descriptions, controls and titles readable. Lora 500/600/700 remains the native prose font; local EPUB/PDF WebViews use a platform serif. Text scaling stays enabled. Labels use sentence case.

The existing spacing scale and 44-point minimum targets remain. Library covers have a fine border and direct metadata beneath them, without another filled card. The shared original moonlit landscape is used for missing or broken covers, including audiobook thumbnails and the player. Real imported artwork always takes priority. Small cover title strips are limited to two lines.

## Shape, elevation, and motion

Radii are 2, 4, 6, 8, 10, and pill for genuinely circular controls. This gives covers, fields and controls sharper edges while keeping accessible hit areas. Shadows remain centralized. Image transformations use the existing 260 ms timing and respect Reduce Motion.

## Reader interaction

Bubble Zoom, its yellow focus ring and long-press region editor are removed. The Artwork action opens image pages in landscape, initially hides chrome, and fits the image to the viewport width. Tall pages start at the top and can be panned. Tap the page to reveal one compact strip with Exit artwork, Fit page/Fit width, page position and Previous/Next. Exiting restores portrait and normal reader fitting. Hardware back and accessibility escape leave Artwork mode before leaving the reader. Web uses a resized/rotated viewport; native orientation locking requires a rebuilt app.

Normal image reading retains edge taps, swipes, pinch, double-tap zoom, page previews and direct page-number jumps. Prose keeps its narrow reading measure and paper/night options.

## Dynamic styles

Font scales, progress widths, image transforms, safe-area offsets and responsive dimensions are constrained dynamic styles. Theme colors remain in `src/theme`; illustrations are inventoried in the asset manifest.

## Centered detail and reading layouts

Story details present a centered 148-point cover above a restrained DM Sans title. Profile hero copy is centered over the illustration and scales within a flowing card. Prose remains left-aligned inside its centered reading column. PDF titles appear on the first source page; later pages use a small location marker to leave more space for reading. Reader sheets use flexible headings so the close control stays reachable on narrow screens.

Focus magnifies the tapped bubble/detail without decorating the art. Its persistent strip offers Whole page and Exit focus. Page appearance uses the same outlined chips for Original, Clarity and Ink. These are reversible reader-session choices, independent of paper/night prose themes.
