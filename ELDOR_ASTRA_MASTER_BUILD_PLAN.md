# ELDOR — ASTRA MASTER BUILD PLAN

> **Purpose:** This document is the source of truth for Astra while building Eldor inside a fresh directory.
>
> **Goal:** Produce a polished, modern, local-first Expo / React Native reading application that feels like a finished indie product, not a generated demo. The UI must closely follow the supplied Eldor mockups, brand boards, icon sheets, asset sheets, and product specification.

---

# 0. THE PRODUCT IN ONE PARAGRAPH

**Eldor** is a unified local-first reading application for manga, comics, books, EPUBs, PDFs, CBZ/CBR archives, and documents.

The product should feel less like a file manager and more like a personal reading companion. The library helps the user organize and enter stories; **the reader is the actual product**. Reading must feel calm, focused, fast, tactile, and premium.

The visual personality is:

- literary
- warm
- approachable
- slightly whimsical
- premium editorial
- native-feeling
- calm rather than sterile
- modern without becoming generic SaaS
- playful without becoming childish

The brand should feel like:

> **modern reading app + illustrated storybook + premium editorial design**

Primary tagline:

> **One place. Every story.**

Secondary phrases that may appear sparingly:

- A quieter world awaits.
- Good stories make better humans.
- Focus on what matters.
- Read more human.

Do **not** turn the app into a fantasy-themed gimmick. The brand personality lives in typography, color, illustration, spacing, microcopy, and transitions. The interface itself must remain highly usable.

---

# 1. ASTRA STARTUP PROTOCOL — DO THIS BEFORE WRITING CODE

This section is **non-negotiable**.

Whenever Astra starts work in this directory, it must first inspect the repository and all supplied files before changing anything.

## 1.1 First-run repository discovery

Before scaffolding Expo, run a complete project discovery.

Conceptually:

```bash
pwd
find . -type f | sort
find . -type d | sort
```

Inspect:

- markdown specifications
- PNG / JPG / JPEG / WEBP images
- SVG files
- PDFs
- JSON files
- font references
- existing source code
- package files
- screenshots
- design boards
- mockups
- UI component sheets
- icon sheets
- branding assets

Do not assume a file is irrelevant because its name is vague.

### Astra must inspect all visual reference assets

For every image:

- read dimensions
- identify what screen / component / branding role it represents
- classify it
- note whether it is:
  - a runtime asset
  - a design reference
  - a brand reference
  - a UI mock
  - an icon sheet
  - an illustration reference
  - a cover-art placeholder
- record the result

Create:

```text
docs/asset-manifest.md
```

The manifest should contain a table similar to:

| File | Type | Intended Use | Runtime Asset? | Notes |
|---|---|---|---|---|
| assets/reference/home.png | UI mock | Home layout | No | visual reference |
| assets/brand/leaf.png | Brand mark | Logo | Yes | gold leaf |
| assets/reference/design-system.png | Design board | tokens/components | No | source of truth |
| assets/illustrations/onboarding.png | Illustration | Welcome screen | Yes | full-bleed art |

If assets change later, refresh the manifest.

## 1.2 Never overwrite source references

Do not modify reference images.

If an asset must be resized, optimized, cropped, or converted:

```text
assets/source/
assets/runtime/
```

Keep originals untouched.

## 1.3 If the directory already contains assets

If `create-expo-app` refuses to initialize because the directory is not empty:

1. preserve every existing file
2. scaffold Expo in a temporary folder
3. merge the scaffold into the project root
4. delete the temporary scaffold only after verification
5. never wipe the root directory

## 1.4 At the beginning of every later work session

Read, in this order:

1. `AGENTS.md`
2. `ELDOR_ASTRA_BUILD_PLAN.md`
3. `docs/asset-manifest.md`
4. `docs/architecture.md`
5. `docs/design-system.md`
6. `docs/current-status.md`
7. `git status`
8. recent commits

Then continue.

---

# 2. NON-NEGOTIABLE ENGINEERING PRINCIPLES

## 2.1 No monolith components

A screen should orchestrate components; it should not contain the entire feature.

Bad:

```text
LibraryScreen.tsx
900 lines
```

Good:

```text
features/library/screens/LibraryScreen.tsx
features/library/components/LibraryHeader.tsx
features/library/components/LibraryFilters.tsx
features/library/components/LibraryStats.tsx
features/library/components/LibraryGrid.tsx
features/library/components/LibraryItemCard.tsx
features/library/hooks/useLibraryFilters.ts
```

Guidelines:

- screen component: ideally under ~180 lines
- reusable UI component: ideally under ~150 lines
- hook: ideally under ~120 lines
- business logic belongs in hooks/services/domain modules
- database logic never lives directly in a screen
- file parsing never lives in JSX
- reader calculations never live in JSX

These are guidelines, not artificial hard limits, but large files require a good reason.

## 2.2 No style chaos

Do not use arbitrary styles throughout screens.

Avoid:

```tsx
<View style={{ marginTop: 17, paddingHorizontal: 13, backgroundColor: "#fafafa" }}>
```

Prefer:

```tsx
<View style={styles.section}>
```

with values coming from design tokens.

**No raw colors outside theme files.**

**No random spacing numbers if a spacing token exists.**

**No duplicated shadows.**

**No screen-specific reinvention of buttons, cards, chips, search bars, typography, navigation rows, etc.**

## 2.3 No Tailwind / NativeWind unless explicitly requested later

Use React Native's native styling system and a real design token layer.

Preferred:

- `StyleSheet.create`
- theme tokens
- primitive components
- feature-specific StyleSheets
- shared typography system

For Expo Web only, a minimal global CSS reset is acceptable, but web CSS must not become the styling architecture.

## 2.4 Strict TypeScript

Enable strict TypeScript.

Avoid:

```ts
any
```

unless wrapping an unavoidable third-party API, and document it.

Use discriminated unions for:

- document formats
- reader states
- import states
- annotation types
- download states

## 2.5 Local-first by default

The app should work without an account.

Personal files remain local unless the user explicitly enables a future sync feature.

No upload is required for reading.

---

# 3. RECOMMENDED STACK

Resolve current compatible package versions instead of blindly pinning old versions.

## Core

- Expo
- React Native
- TypeScript
- Expo Router
- `pnpm`

## Navigation

- Expo Router
- native stacks where appropriate
- route groups for onboarding and tabs

## Images

- `expo-image`

Use it for:

- covers
- thumbnails
- page rendering where appropriate
- caching
- prefetching

## Lists

Prefer:

- `@shopify/flash-list`

For:

- library grid
- search results
- chapter lists
- notes
- downloads
- page thumbnails

## State

Use small focused stores.

Recommended:

- Zustand for app/client state

Examples:

- reader session state
- filter state
- temporary import state
- appearance preferences

Do **not** create a mega global store.

## Persistence

Use:

- `expo-sqlite` for structured persistent application data
- AsyncStorage only for tiny settings where SQLite is unnecessary

SQLite should store:

- library metadata
- collections
- reading positions
- annotations
- bubble regions
- import records
- search index metadata

## File access

Use current Expo-compatible APIs:

- `expo-document-picker`
- `expo-file-system`
- Android Storage Access Framework APIs where available

## Gestures + animation

Use:

- `react-native-gesture-handler`
- `react-native-reanimated`

Bubble Zoom, reader chrome, zoom/pan, sheets, and polished transitions should rely on these rather than JS-driven frame-by-frame animation.

## Icons

Use one coherent icon family.

Recommended:

- `lucide-react-native`

Do not mix five icon libraries.

## Haptics

Use:

- `expo-haptics`

Sparingly.

Examples:

- bookmark confirmation
- selection
- import completion
- Bubble Zoom activation
- long-press region editing

## Hashing / identifiers

Use a current compatible crypto/hash library or Expo crypto APIs.

SHA-256 may be used for import deduplication where useful.

---

# 4. PROJECT STRUCTURE

Use feature-first organization.

```text
eldor/
├── app/
│   ├── _layout.tsx
│   │
│   ├── (onboarding)/
│   │   ├── _layout.tsx
│   │   ├── index.tsx
│   │   ├── preferences.tsx
│   │   └── import.tsx
│   │
│   ├── (tabs)/
│   │   ├── _layout.tsx
│   │   ├── index.tsx
│   │   ├── library.tsx
│   │   ├── search.tsx
│   │   ├── notes.tsx
│   │   └── profile.tsx
│   │
│   ├── series/
│   │   └── [seriesId]/
│   │       ├── index.tsx
│   │       └── chapters.tsx
│   │
│   ├── reader/
│   │   └── [documentId].tsx
│   │
│   ├── downloads.tsx
│   │
│   └── settings/
│       ├── index.tsx
│       ├── reader.tsx
│       └── appearance.tsx
│
├── src/
│   ├── components/
│   │   ├── primitives/
│   │   │   ├── AppText.tsx
│   │   │   ├── AppButton.tsx
│   │   │   ├── IconButton.tsx
│   │   │   ├── Surface.tsx
│   │   │   ├── Screen.tsx
│   │   │   ├── Chip.tsx
│   │   │   ├── Divider.tsx
│   │   │   ├── ProgressBar.tsx
│   │   │   └── EmptyState.tsx
│   │   │
│   │   └── navigation/
│   │
│   ├── features/
│   │   ├── onboarding/
│   │   ├── library/
│   │   ├── search/
│   │   ├── series/
│   │   ├── reader/
│   │   ├── annotations/
│   │   ├── downloads/
│   │   ├── profile/
│   │   └── imports/
│   │
│   ├── reader/
│   │   ├── adapters/
│   │   ├── engine/
│   │   ├── bubbleZoom/
│   │   ├── gestures/
│   │   └── types.ts
│   │
│   ├── db/
│   │   ├── schema.ts
│   │   ├── migrations/
│   │   ├── repositories/
│   │   └── database.ts
│   │
│   ├── services/
│   │   ├── importService.ts
│   │   ├── thumbnailService.ts
│   │   ├── searchService.ts
│   │   └── fileService.ts
│   │
│   ├── theme/
│   │   ├── colors.ts
│   │   ├── typography.ts
│   │   ├── spacing.ts
│   │   ├── radii.ts
│   │   ├── shadows.ts
│   │   ├── motion.ts
│   │   ├── layout.ts
│   │   ├── darkReaderTheme.ts
│   │   └── index.ts
│   │
│   ├── hooks/
│   ├── utils/
│   ├── types/
│   └── constants/
│
├── assets/
│   ├── source/
│   ├── runtime/
│   ├── fonts/
│   ├── illustrations/
│   ├── covers/
│   └── reference/
│
├── scripts/
│   ├── index-assets.mjs
│   └── check-design-tokens.mjs
│
├── docs/
│   ├── architecture.md
│   ├── design-system.md
│   ├── asset-manifest.md
│   ├── data-model.md
│   ├── reader-engine.md
│   ├── import-pipeline.md
│   ├── current-status.md
│   └── decisions/
│
├── tests/
├── AGENTS.md
└── README.md
```

Expo route files should remain thin wrappers around feature screens.

Example:

```tsx
export { LibraryScreen as default } from "@/features/library/screens/LibraryScreen";
```

---

# 5. DESIGN SYSTEM — SOURCE OF TRUTH

The supplied Eldor design boards are visual references.

Reproduce their **system**, not their exact pixel mistakes.

## 5.1 Core colors

```ts
export const colors = {
  forest: "#1F3B2E",
  forestDeep: "#14281F",
  gold: "#C9A962",
  ivory: "#FAF7EE",
  paper: "#FFFCF5",
  charcoal: "#1F1F1F",
  sage: "#A7B49A",
  fog: "#D9D9D4",
  slate: "#667085",
  error: "#B24D4D",
  success: "#2E7D5B",

  readerBg: "#0B0F0D",
  readerSurface: "#111815",
  readerText: "#F5F2EA",
};
```

Every semantic color must alias these tokens.

Examples:

```ts
background.primary
background.surface
text.primary
text.secondary
border.subtle
accent.primary
accent.gold
status.success
status.error
```

Do not scatter palette names directly across components either.

## 5.2 Typography

Use real downloadable fonts through Expo font packages.

### Display / literary typeface

**Playfair Display**

Recommended weights:

- 500
- 600
- 700

Use for:

- Eldor wordmark
- hero headings
- screen H1 titles
- major section titles
- literary quotes

Do not use Playfair for tiny UI labels.

### UI typeface

**Inter**

Weights:

- 400
- 500
- 600
- 700

Use for:

- buttons
- list metadata
- labels
- navigation
- descriptions
- search
- settings
- chips
- progress labels

### Optional handwritten accent

If reference designs include handwritten marginalia, use a single optional handwritten font only for decorative illustrations or empty-state phrases.

Recommended:

- Caveat
- Kalam

Never use handwritten type for essential controls.

## 5.3 Type scale

Suggested mobile scale:

```text
Brand / Splash
44 / 48, Playfair Display 700

Display H1
36 / 42, Playfair Display 700

Screen H1
32 / 38, Playfair Display 700

H2
26 / 32, Playfair Display 600

H3
20 / 26, Playfair Display 600

Body Large
17 / 26, Inter 400

Body
16 / 24, Inter 400

Body Small
14 / 20, Inter 400

Label
14 / 18, Inter 600

Button
15 / 20, Inter 600

Metadata
12 / 16, Inter 500

Uppercase Eyebrow
11 / 14, Inter 600
letterSpacing: 1.6
```

Dynamic Type / font scaling must remain enabled unless a very specific visual control cannot tolerate it.

## 5.4 Spacing

Use an 8-point-driven scale.

```ts
space = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
}
```

Default phone horizontal page padding:

```text
20 px
```

Large phone / compact tablet:

```text
24 px
```

Do not use random values like `13`, `19`, or `27` unless justified by geometry.

## 5.5 Radii

```ts
radii = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  pill: 999,
}
```

General usage:

- chips: pill
- buttons: 16–20
- cards: 16
- large hero card: 20–24
- reader toolbar: 24+
- cover image: 10–14

The app should be rounded but **not bubbly**.

## 5.6 Shadows

Define shadows centrally.

### shadow.xs

For tiny controls:

```text
iOS:
color #000
opacity 0.04
radius 4
offset 0, 1

Android:
elevation 1
```

### shadow.sm

Cards:

```text
opacity 0.07
radius 8
offset 0, 3
elevation 2
```

### shadow.md

Hero / lifted surface:

```text
opacity 0.10
radius 16
offset 0, 8
elevation 5
```

### shadow.floating

Floating reader toolbar / modal surface:

```text
opacity 0.18
radius 24
offset 0, 12
elevation 8
```

Never improvise shadows inside individual screens.

## 5.7 Borders

Default:

```text
1 px
fog / 55–70% opacity
```

Selected states may use:

```text
1–1.5 px forest
```

Gold should usually indicate:

- special focus
- progress
- literary accent
- Bubble Zoom
- premium detail

Gold must not become the default button color.

## 5.8 Control dimensions

Minimum touch target:

```text
44 × 44
```

Primary button:

```text
height 52
radius 18
horizontal padding 20–24
```

Search field:

```text
height 48
radius 16–18
```

Chip:

```text
height 34–36
horizontal padding 14–16
```

Icon button:

```text
44 × 44
```

Bottom tab bar:

```text
content height approximately 64
+ safe area inset
```

Library row:

```text
minimum 72
```

Cover aspect ratio:

```text
2:3
```

## 5.9 Motion

The app should feel responsive, not animated for animation's sake.

Timing tokens:

```text
press: 100–120 ms
micro fade: 160–180 ms
sheet / navigation emphasis: 240–280 ms
```

Spring baseline:

```text
damping ~20
stiffness ~220
mass ~0.8
```

Respect Reduce Motion.

---

# 6. STYLE ENFORCEMENT

Use linting to prevent design drift.

Recommended ESLint rules / plugins where compatible:

- no inline styles
- no color literals
- unused imports
- import ordering
- strict hooks rules

Add:

```bash
pnpm lint
pnpm lint:design
```

`scripts/check-design-tokens.mjs` should scan source files and warn/error for:

- raw hex colors outside `src/theme`
- obvious `style={{ ... }}` blocks
- duplicated shadow declarations
- suspicious arbitrary spacing values where tokens should be used

Exception:

Dynamic Reanimated transform styles may be inline/generated.

Document exceptions.

---

# 7. PRIMITIVE UI COMPONENTS

Build primitives **before** building every screen separately.

Required primitives:

```text
AppText
Screen
Surface
AppButton
IconButton
Chip
ProgressBar
Divider
SearchField
SegmentedControl
SettingRow
StatCard
EmptyState
BottomSheetHeader
CoverImage
```

## AppText

Variants:

```text
brand
display
h1
h2
h3
body
bodySmall
label
button
metadata
eyebrow
```

## AppButton

Variants:

```text
primary
secondary
ghost
goldAccent
danger
```

Sizes:

```text
sm
md
lg
```

States:

```text
default
pressed
disabled
loading
```

Buttons should not each invent their own text or icon layout.

## Surface

Variants:

```text
flat
outlined
raised
floating
reader
```

---

# 8. ONBOARDING FLOW

The onboarding must feel like entering Eldor's world, not signing up for software.

No account requirement.

## Screen 1 — Welcome

Contents:

- Eldor mark / wordmark
- `One place. Every story.`
- short supporting sentence
- storybook landscape illustration
- reader + small cat
- CTA: `Get Started`
- secondary: `I already have a library`

Do not overload the screen.

## Screen 2 — Preferences

Collect only useful defaults.

### What do you read?

Selectable visual tiles:

- Manga
- Comics
- Books
- Docs
- Essays
- Fantasy
- Sci-Fi

### Reading direction

- Left to Right
- Right to Left
- Vertical

Explain that it can be changed per title.

### Offline preference

Examples:

- Enable offline reading
- Wi-Fi only downloads

## Screen 3 — Import your library

The product is local-first.

Prominent copy:

> Your library. Your device.

Actions:

- Import files
- Choose a folder (Android where supported)
- Continue without importing

Do not force cloud login.

---

# 9. IMPORTANT — FILE DISCOVERY DURING APP ONBOARDING

The app itself should help discover a user's content, but must respect platform permissions and privacy.

Do **not** request broad invasive filesystem access.

## Android

Where supported:

- allow user to choose a directory using the Storage Access Framework
- retain access permission when possible
- recursively scan the user-approved directory
- index supported reading files

Supported extensions to search for:

```text
.pdf
.epub
.cbz
.cbr
.zip (only if explicitly recognized as comic archive)
.txt
.md
```

Do not blindly ingest every ZIP archive.

## iOS

iOS does not allow arbitrary filesystem crawling.

Use:

- Files document picker
- multiple file selection
- user-approved imports

Explain the limitation naturally in UI; do not pretend whole-device scanning exists.

## Import UX

After selection:

1. show immediate progress
2. index files asynchronously
3. do not block the app
4. show items as they become ready
5. extract metadata when possible
6. generate thumbnails
7. detect duplicates
8. show skipped unsupported files
9. allow retry

Import states:

```ts
type ImportStatus =
  | "queued"
  | "reading"
  | "extracting-metadata"
  | "generating-thumbnail"
  | "indexing"
  | "ready"
  | "duplicate"
  | "unsupported"
  | "error";
```

The original file must never be modified.

---

# 10. HOME SCREEN

The Home screen is personalized and editorial.

Order:

1. top brand row
2. greeting
3. content filters
4. primary Continue Reading / Featured card
5. Up Next
6. Recently Added or Explore Your Shelf
7. bottom tabs

Use the visual hierarchy shown in Eldor references.

## Hero card

Approximate dimensions on a normal phone:

```text
width: screen width - 40
height: 210–240
radius: 20
```

Content:

- artwork
- title
- chapter / page
- description
- progress
- CTA arrow

Use a gradient overlay only when needed for text readability.

Avoid glossy "SaaS" gradients.

## Home sections

Use fictional or user-imported content.

Do not ship copyrighted manga imagery copied from mockups.

Mocks may contain recognizable titles for demonstration. Production fixture content should be original.

Suggested fictional fixtures:

- The Ashen Road
- Blade of Silence
- The Green Between
- Orbital Horizons
- Notes from Eldrin
- The Nameless City

---

# 11. LIBRARY SCREEN

The Library is dense enough to be useful but never spreadsheet-like.

Top:

- `My Library`
- search
- add/import action
- content chips

Optional compact statistics:

- titles
- collections
- downloads

Controls:

- sort
- grid/list toggle

Sort options:

- Recently Added
- Recently Read
- Title
- Author
- Progress

Filters:

- All
- Comics
- Manga
- Books
- Docs
- Favorites
- Downloads
- Collections

## Grid card

Cover ratio:

```text
2:3
```

Card content:

- cover
- progress bar
- progress percent
- title
- author
- overflow menu

Do not wrap every card in a giant white rounded container if the cover itself already establishes hierarchy.

---

# 12. SERIES DETAILS

This must feel editorial and story-first.

Content:

- hero/cover artwork
- title
- author
- tags
- description
- reading state
- progress
- primary Continue Reading
- Download
- More
- volumes

Primary action must be visually obvious.

## Volumes

Horizontal list.

Each item:

- cover
- volume number
- optional subtitle
- downloaded state
- current state

---

# 13. CHAPTER LIST

Must support expandable volume groups.

States:

- completed
- current
- unread
- downloaded
- unavailable/error

Example:

```text
Vol. 1
  ✓ 1 The Last Village
  ✓ 2 Ashes and Embers
  ✓ 3 A Different Sky
  ● 4 The Road Awakens    CURRENT
  ↓ 5 Travelers           DOWNLOADED
    6 The Silent Forest
```

Bottom sticky CTA:

```text
Continue Chapter 4
```

The CTA stays above safe area.

---

# 14. READER — MOST IMPORTANT PART OF THE APPLICATION

Treat the reader as a separate product surface.

The normal application chrome should disappear.

Reader background:

```text
#0B0F0D
```

Reader toolbar:

```text
dark elevated surface
slightly translucent only if performance remains excellent
```

## Reader top chrome

Only while visible:

- back
- document title
- chapter
- page count

## Reader bottom toolbar

Items:

- Chapters
- Brightness
- Bubble Zoom
- More

Tap the page to show/hide chrome.

Auto-hide after a short delay while reading.

---

# 15. READER ENGINE ARCHITECTURE

The reader UI must not care whether a page came from:

- CBZ
- CBR
- PDF
- EPUB
- images

Build adapters.

Concept:

```ts
export interface ReaderAdapter {
  readonly type: DocumentType;

  load(document: LibraryDocument): Promise<void>;

  getMetadata(): Promise<ReaderMetadata>;

  getSectionCount(): Promise<number>;

  getSection(index: number): Promise<ReaderSection>;

  getLocator(): ReaderLocator;

  restore(locator: ReaderLocator): Promise<void>;

  destroy(): Promise<void>;
}
```

Specialized capabilities may use feature interfaces:

```ts
interface PagedReaderAdapter {}
interface ReflowableReaderAdapter {}
interface SearchableReaderAdapter {}
interface ThumbnailProvider {}
interface TextExtractor {}
```

Possible adapters:

```text
ImageSequenceAdapter
CbzAdapter
CbrAdapter
PdfAdapter
EpubAdapter
```

Do not pretend all formats behave identically.

---

# 16. BUBBLE ZOOM — SIGNATURE FEATURE

Bubble Zoom is **not Guided View**.

It should preserve page context while bringing dialogue toward the reader.

Flow:

```text
Page
→ tap speech bubble
→ page subtly re-centers/scales
→ selected bubble becomes easier to read
→ surrounding art remains visible
→ swipe/tap moves to next bubble
→ exit returns smoothly
```

## Region model

Use normalized coordinates.

```ts
export type ReadingRegion = {
  id: string;

  type:
    | "speech-bubble"
    | "caption"
    | "panel";

  bounds: {
    x: number;      // 0–1
    y: number;      // 0–1
    width: number;  // 0–1
    height: number; // 0–1
  };

  order: number;

  confidence?: number;

  source:
    | "automatic"
    | "heuristic"
    | "manual";
};
```

Never save pixel-only coordinates.

## Zoom behavior

Typical target scale:

```text
1.5x – 2.2x
```

But compute based on:

- viewport size
- bubble rectangle
- safe areas
- remaining contextual art

Do not simply crop the bubble to fullscreen.

Aim for at least roughly 25–40% contextual art remaining when possible.

## Animation

Use Reanimated.

Animate:

- scale
- translation
- dimming of unrelated content
- focus ring / gold accent

No bounce-heavy spring.

## Bubble navigation

When active:

- swipe horizontal
- or tap subtle next/previous controls

Progress:

```text
3 / 8
```

Exit:

- tap outside
- back
- Bubble Zoom button

## Manual Bubble Region Editor

Must exist as an architecture path even if shipped after v1 UI.

Actions:

- add region
- resize
- move
- delete
- reorder

Automatic detection must never lock users out of correction.

---

# 17. READER PERFORMANCE

Comic pages can be huge.

Rules:

- never render an entire long series at full resolution simultaneously
- prefetch only adjacent pages
- release pages far outside the viewport
- use device-appropriate decoded dimensions
- do not store giant base64 strings
- use file URIs
- memoize expensive page components
- avoid rerendering the full reader on toolbar changes

For paged reading:

```text
previous page
current page
next page
```

should be the default prefetch window, expandable if memory permits.

For vertical reading:

use windowed lists.

---

# 18. READING MODES

Support architecture for:

- Left-to-right page mode
- Right-to-left page mode
- Vertical continuous
- Double-page where screen width permits
- EPUB reflow mode

Reader settings:

- Light
- Sepia
- Dark
- AMOLED
- reading direction
- brightness
- animation
- show page number
- show clock
- auto-hide controls
- tap zones
- Bubble Zoom

---

# 19. DATA MODEL

Keep the domain model format-independent.

## Library item

```ts
type LibraryItem = {
  id: string;
  kind:
    | "manga"
    | "comic"
    | "book"
    | "document";

  format:
    | "pdf"
    | "epub"
    | "cbz"
    | "cbr"
    | "images"
    | "text";

  title: string;
  author?: string;

  sourceUri: string;
  localUri?: string;

  coverUri?: string;

  description?: string;
  tags: string[];

  createdAt: string;
  updatedAt: string;

  favorite: boolean;
};
```

## Progress

```ts
type ReadingProgress = {
  itemId: string;
  sectionId?: string;

  pageIndex?: number;
  scrollOffset?: number;

  percentage: number;

  updatedAt: string;
};
```

## Annotation

```ts
type Annotation = {
  id: string;
  itemId: string;

  type:
    | "bookmark"
    | "note"
    | "highlight";

  locator: ReaderLocator;

  excerpt?: string;
  note?: string;

  createdAt: string;
  updatedAt: string;
};
```

## Collections

Collections should contain library item IDs, not copy items.

## Bubble regions

Store separately per page/document locator.

---

# 20. SEARCH

Global search should search:

- titles
- authors
- series
- chapters
- notes
- highlights
- extracted PDF text
- EPUB text

Use SQLite FTS where available and appropriate.

Do not block initial import while full-text indexing completes.

Index metadata first, then text progressively.

Search result displays:

- thumbnail
- title
- type
- source
- locator
- snippet where appropriate

Example:

```text
The Ashen Road
Vol. 1 · Ch. 3

"...some paths never fade."
```

---

# 21. NOTES / HIGHLIGHTS / BOOKMARKS

One unified screen.

Tabs:

- All
- Notes
- Highlights
- Bookmarks

Each entry:

- content title
- chapter/page
- excerpt
- date
- optional color
- note text

Tapping returns to the exact reader location.

---

# 22. DOWNLOADS

Downloads must clearly communicate state.

States:

```text
queued
downloading
paused
downloaded
failed
```

Display:

- title
- thumbnail
- file size
- progress
- chapters/volumes
- pause/resume
- remove local copy

Never imply removing a download deletes the user's original imported file.

---

# 23. PROFILE / SETTINGS

Keep it personal, not corporate.

Header:

```text
Explorer
"A quieter world awaits."
```

Statistics:

- Series
- Chapters
- Hours Read

Options:

- Reading Stats
- Notes & Highlights
- Downloads
- Reading Preferences
- Appearance
- Backup & Sync
- Help & Feedback
- About

Backup & Sync may initially be a future-facing screen unless actual sync is implemented.

Do not fake successful cloud sync.

---

# 24. TAB NAVIGATION

Tabs:

```text
Home
Library
Search
Notes
Profile
```

Use a custom tab bar only if necessary.

Otherwise use native navigation primitives with styled icons.

Active tab:

- forest green
- tiny restrained gold accent/dot is acceptable

Inactive:

- muted slate

Tab labels use Inter 12–13 / 500.

---

# 25. ACCESSIBILITY

Every screen must support:

- screen readers
- semantic labels
- minimum touch targets
- sufficient contrast
- reduced motion
- font scaling

Do not use color alone to communicate:

- completed
- downloaded
- current
- error

Reader controls must have accessible labels.

Example:

```text
"Bubble Zoom, off"
"Bubble Zoom, on"
"Go to next dialogue bubble"
```

---

# 26. PERFORMANCE RULES

The app should feel immediate.

## Avoid

- giant Context providers
- rerendering tab screens unnecessarily
- large synchronous filesystem scans on JS thread
- decoding full-resolution images for small thumbnails
- base64 content
- expensive selectors without memoization
- hundreds of images mounted simultaneously

## Prefer

- FlashList
- expo-image caching
- small Zustand stores
- selectors
- repository layer
- async indexing
- optimistic UI
- progressive import
- memoized cards
- lazy format adapters

Home and Library should feel interactive immediately after navigation.

---

# 27. ERROR STATES

Every async flow needs:

- loading
- empty
- partial
- error
- retry

Examples:

### Failed import

```text
We couldn't read this file.
The original file has not been changed.

Try again
```

### Unsupported format

```text
This format isn't supported yet.
```

### Empty Library

Use Eldor illustration and:

```text
Your library is quiet.

Bring in a story when you're ready.
```

CTA:

```text
Import a book
```

---

# 28. DOCUMENTATION REQUIREMENTS

Documentation is part of the product.

Astra must create and maintain:

## README.md

Include:

- what Eldor is
- setup
- commands
- development build notes
- project structure
- supported formats
- architectural overview

## docs/architecture.md

Explain:

- route architecture
- feature boundaries
- data flow
- state management
- services/repositories
- reader adapters

## docs/design-system.md

Document:

- colors
- typography
- radii
- shadows
- spacing
- component variants
- motion

## docs/data-model.md

Document SQLite schema and domain types.

## docs/reader-engine.md

Document adapters and rendering flow.

## docs/import-pipeline.md

Document:

- permission model
- file scanning
- metadata extraction
- dedupe
- thumbnail generation
- indexing

## docs/current-status.md

Keep:

```text
Done
In progress
Next
Known limitations
```

updated during development.

## ADRs

Use:

```text
docs/decisions/0001-use-sqlite.md
docs/decisions/0002-reader-adapter-model.md
```

for significant architecture choices.

---

# 29. TESTING

Use tests for logic that can quietly corrupt the experience.

Prioritize:

- import normalization
- deduplication
- reading progress
- locator serialization
- Bubble Zoom geometry
- reading order
- database repositories
- search indexing
- collections
- migrations

Component tests:

- selected/unselected chips
- button states
- chapter row states
- progress bars
- accessibility labels

If practical, add Maestro flows:

```text
onboarding → import
home → series → reader
library → search
reader → Bubble Zoom → exit
```

---

# 30. DEVELOPMENT PHASES

Do not try to build everything in a single uncontrolled pass.

---

## PHASE 0 — DISCOVERY

Deliver:

- complete file scan
- asset manifest
- design extraction notes
- implementation plan
- project bootstrap

No major screen implementation before this is complete.

---

## PHASE 1 — FOUNDATION

Build:

- Expo Router
- strict TypeScript
- aliases
- fonts
- theme tokens
- primitive UI
- navigation shell
- SQLite initialization
- linting
- formatting
- docs

Acceptance:

- app boots
- fonts load without flash if possible
- Home placeholder renders using only design-system primitives
- no raw color literals in screens

---

## PHASE 2 — POLISHED STATIC PRODUCT SHELL

Build all major visual screens using fixture data:

- onboarding
- home
- library
- search
- series
- chapters
- reader normal view
- Bubble Zoom visual state
- notes
- downloads
- profile/settings

This phase should make the app visually match Eldor references before complex file format work begins.

Acceptance:

- consistent tokens
- smooth tab navigation
- no giant components
- polished loading/empty states
- visual consistency across all screens

---

## PHASE 3 — LOCAL LIBRARY

Implement:

- file picker
- Android approved-folder scanning
- import queue
- SQLite persistence
- duplicate detection
- metadata
- covers/thumbnails
- persistent library

Acceptance:

- restart app and library remains
- imports do not freeze UI
- files remain local
- unsupported files handled gracefully

---

## PHASE 4 — CORE READER

First fully support a manageable format.

Suggested sequence:

1. image sequence / CBZ
2. PDF
3. EPUB
4. CBR

Reason:

CBZ + image pages provide the cleanest path to validating the comic reader and Bubble Zoom architecture.

Acceptance:

- open document
- page navigation
- progress persistence
- zoom/pan
- RTL/LTR
- vertical mode where applicable
- reader chrome auto-hide

---

## PHASE 5 — BUBBLE ZOOM

First implement manual/known regions.

Then architecture for detection.

Build:

- normalized regions
- tap targeting
- focus animation
- next/previous bubble
- contextual page visibility
- region editing
- persisted ordering

Acceptance:

- no manual pan required during bubble sequence
- page context remains visible
- exiting returns exactly to prior page transform
- responsive at 60fps on a typical midrange device

---

## PHASE 6 — SEARCH + ANNOTATIONS

Build:

- metadata search
- SQLite FTS
- notes
- highlights where supported
- bookmarks
- jump-to-location

---

## PHASE 7 — HARDENING

Focus:

- performance
- memory
- large libraries
- large pages
- accessibility
- error recovery
- Android/iOS differences
- responsive tablet layout
- reduced motion
- offline handling

---

# 31. DEFINITION OF POLISHED

Do not call a screen complete if it only "works."

A polished Eldor screen should satisfy all of the following:

## Visual

- consistent spacing
- no accidental misalignment
- real fonts loaded
- no default RN-looking buttons
- consistent icons
- consistent border radii
- controlled shadows
- empty/loading/error states
- safe-area correct
- keyboard safe
- text does not collide at larger font scales

## Interaction

- press states
- haptics where appropriate
- no dead taps
- visual feedback within ~100ms
- smooth list scrolling
- no unexpected layout jumps

## Architecture

- screen composition is modular
- logic extracted
- styles tokenized
- domain logic tested
- no raw DB calls in UI

## Product

- copy matches Eldor personality
- user understands what happens
- privacy is clear
- local-first is real, not just marketing

---

# 32. FIXTURE CONTENT POLICY

Reference mockups may contain recognizable commercial titles because they were visual prototypes.

Do not depend on copyrighted covers in production fixtures.

Default dev content should use original names such as:

```text
The Ashen Road
Blade of Silence
The Green Between
Orbital Horizons
Notes from Eldrin
The Nameless City
Whispering Pines
The Hollow City
Letters from Elsewhere
```

Use supplied original Eldor artwork where provided.

---

# 33. TABLET / RESPONSIVE BEHAVIOR

Phone is primary.

For tablets:

- keep reading content centered
- avoid stretching prose to full width
- use two-pane Library / Details only if it improves usability
- use max content widths

Suggested:

```text
general content max width: 760
settings max width: 720
reader: full available viewport
```

Library grid should increase column count naturally.

---

# 34. DESIGN REVIEW CHECKLIST BEFORE EACH COMMIT

Ask:

1. Is this consistent with the supplied reference assets?
2. Did I use global tokens?
3. Did I create a duplicate component?
4. Is the screen component getting too large?
5. Is there a loading state?
6. Is there an empty state?
7. Is there an error state?
8. Does it work offline?
9. Does it respect safe areas?
10. Is every touch target large enough?
11. Does dark reader mode remain readable?
12. Did I preserve the original user file?
13. Did I document the new architecture?

---

# 35. ASTRA WORKING STYLE

Astra should work like an experienced product engineer, not a one-shot code generator.

Before each phase:

1. state the plan briefly
2. inspect existing code
3. implement in small coherent commits
4. run TypeScript
5. run lint
6. run tests
7. update docs/current-status.md

Do not casually rewrite working architecture because a new screen is easier another way.

Refactor when there is a clear reason.

---

# 36. COMMAND QUALITY GATE

Before declaring meaningful work complete, run the equivalent of:

```bash
pnpm typecheck
pnpm lint
pnpm lint:design
pnpm test
pnpm exec expo export --platform web
```

For native-specific phases:

```bash
pnpm exec expo-doctor
```

and verify a development build when native dependencies require it.

If a command fails because of a known platform limitation, document it instead of hiding it.

---

# 37. WHAT SUCCESS LOOKS LIKE

When this project is done, Eldor should not feel like:

- a template
- a CRUD app
- a file manager
- Material UI with book covers
- AI-generated dashboard cards
- a college prototype

It should feel like:

> **someone cared deeply about reading and then built the software they wanted to read inside.**

The user should be able to:

1. open Eldor
2. bring in their stories
3. see them become a beautiful personal library
4. open a title
5. disappear into the reader
6. close the app
7. return later exactly where they stopped

And for comics:

> tap a dialogue bubble, have the page gently bring the words closer, move to the next bubble, and never lose the page itself.

That experience is the center of Eldor.

---

# 38. FINAL INSTRUCTION TO ASTRA

Do not rush to generate hundreds of files.

Start by understanding the references.

Build the design system first.

Build the screen architecture second.

Build the local library third.

Build the reader carefully.

Polish continuously.

When a choice exists between **more features** and **a more convincing reading experience**, prioritize the reading experience.
