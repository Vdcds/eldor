# Eldor asset manifest

Inventory from the complete pre-bootstrap scan on 2026-09-22. The root contained this plan and eleven PNG images; `.git`, `.agents`, and `.codex` were empty directories. No SVG, font, PDF, JSON, package, or source files were supplied. Original references stay untouched.

| File                                             |  Dimensions | Type                                              | Intended use                                                                                   | Runtime asset? | Notes                                                                                                            |
| ------------------------------------------------ | ----------: | ------------------------------------------------- | ---------------------------------------------------------------------------------------------- | -------------- | ---------------------------------------------------------------------------------------------------------------- |
| `assets/reference/splash.png`                    |  863 × 1822 | Welcome UI mock; illustration and brand reference | Welcome composition, wordmark, reader and cat landscape, CTAs                                  | No             | Full phone screenshot with device chrome and embedded text; cannot be reused directly as app art.                |
| `assets/reference/onboarding.png`                |  863 × 1822 | Onboarding UI mock                                | Preferences layout, category tiles, reading direction, offline options                         | No             | Decorative landscape and category art are embedded in the mock.                                                  |
| `assets/reference/search.png`                    |  863 × 1822 | Search UI mock                                    | Search field, chips, result rows, tab bar                                                      | No             | Contains embedded fixture covers and text.                                                                       |
| `assets/reference/home.png`                      |  863 × 1822 | Series detail UI mock                             | Hero artwork, metadata, progress, actions, volume carousel                                     | No             | Despite its filename, this image depicts a series detail screen, not the editorial Home screen.                  |
| `assets/reference/chapter-list.png`              |  863 × 1822 | Chapter list UI mock                              | Series summary, segmented navigation, expanded volume, chapter states, sticky CTA              | No             | Current chapter uses a warm paper highlight.                                                                     |
| `assets/reference/reader.png`                    |  863 × 1822 | Reader UI mock                                    | Dark reader chrome, full-page comic, top details and bottom toolbar                            | No             | Comic page and controls are baked into one screenshot.                                                           |
| `assets/reference/bubble-zoom.png`               |  863 × 1822 | Reader feature UI mock                            | Bubble Zoom contextual focus, gold ring, active toolbar state                                  | No             | The enlarged bubble is a visual target, not a reusable region asset.                                             |
| `assets/reference/profile.png`                   |  863 × 1822 | Profile UI mock                                   | Profile hero, statistics, settings rows, tab bar                                               | No             | Landscape, avatar, icons, and text are baked into the screenshot.                                                |
| `assets/reference/ui-assets-sheet/Asset 1 .png`  | 1122 × 1402 | Brand identity board                              | Leaf mark, wordmark lockups, palette, typography, voice, scenic art direction                  | No             | Reference board only; the displayed logo and scenery need separate licensed or original exports for runtime use. |
| `assets/reference/ui-assets-sheet/assets 2.png`  | 1122 × 1402 | UI asset and icon sheet                           | Navigation and utility icon language, status badges, category imagery, empty states, ornaments | No             | Composite sheet; do not crop and ship it as runtime icons. Use one coherent icon family and original art.        |
| `assets/reference/ui-assets-sheet/assets 3 .png` | 1122 × 1402 | UI component and token board                      | Button, field, card, reader control, list, color, type, radius, spacing patterns               | No             | Includes example commercial covers; treat these as visual examples only.                                         |

## Runtime policy

All supplied PNGs are design or brand references. They contain complete layouts, device frames, embedded type, or composite sheets. Do not place them directly in app screens. Future extracted or purpose-made assets belong in `assets/runtime/`, with originals preserved and this manifest updated. Production fixture covers must use original artwork and titles.

## Phase 2 original runtime art

These images were generated for Eldor fixtures with the built-in imagegen tool. Each is 1024 × 1536 PNG, contains no embedded title or UI, and is separate from the supplied references.

| File                                            | Intended use                         | Runtime asset? |
| ----------------------------------------------- | ------------------------------------ | -------------- |
| `assets/runtime/eldor-vista.png`                | Welcome and profile scenic artwork   | Yes            |
| `assets/runtime/ashen-road.png`                 | The Ashen Road cover and feature art | Yes            |
| `assets/runtime/blade-of-silence.png`           | Blade of Silence cover               | Yes            |
| `assets/runtime/green-between.png`              | The Green Between cover              | Yes            |
| `assets/runtime/orbital-horizons.png`           | Orbital Horizons cover               | Yes            |
| `assets/runtime/ashen-page.png`                 | Static Ashen Road comic page         | Yes            |
| `assets/runtime/ashen-volume-2.png`             | The Ashen Road volume 2 art          | Yes            |
| `assets/runtime/ashen-volume-3.png`             | The Ashen Road volume 3 art          | Yes            |
| `assets/runtime/eldor-icon.png`                 | Android launcher icon                | Yes            |
| `assets/runtime/eldor-splash-mark.svg` / `.png` | Native splash mark                   | Yes            |

## September 30 typography overhaul

DM Sans 400/500/600/700 and Lora 500/600/700 are bundled runtime fonts supplied by `@expo-google-fonts/dm-sans` and `@expo-google-fonts/lora` (OFL-licensed package assets). The previous font packages remain installed but are no longer loaded. Runtime illustrations and all supplied reference PNGs are unchanged.

## Omarchy artwork and typography pass

| File / package                      | Dimensions             | Intended use                                                                    | Runtime asset? | Notes                                                                                                                                                         |
| ----------------------------------- | ---------------------- | ------------------------------------------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `assets/runtime/default-cover.jpg`  | 1024 × 1536            | Missing/broken book covers, audiobook shelf/player, Home and appearance preview | Yes            | Original built-in imagegen output, converted to an optimized JPEG (about 336 KB); bundled offline. Existing covers and supplied PNG references are untouched. |
| `@expo-google-fonts/jetbrains-mono` | 400 / 500 font weights | Wordmark, headings, metadata                                                    | Yes            | OFL-licensed package fonts, bundled through Expo Font. DM Sans and Lora remain bundled.                                                                       |

Generated with the built-in imagegen tool. Original output: `/home/vedant/.codex/generated_images/01a0f196-d46b-79e2-8c67-ac990d77400b/exec-8562f3b5-6496-4d6b-8100-7a067507a4c2.png`. No supplied reference was used as an edit target.

Final prompt:

> Use case: illustration-story. Asset type: original default cover artwork for Eldor, a local book and audiobook library with an Omarchy-inspired charcoal interface. Create a portrait 2:3 illustration, a quiet nocturnal mountain lake, layered slate-blue ridgelines, silhouetted pines, a small moon reflected in water, delicate woodcut engraving texture, restrained Japanese landscape print composition. Palette: charcoal black, desaturated steel blue, faded lavender, pale silver moon. Memorable simple silhouette readable at thumbnail size. Full bleed, center-weighted composition with lower third dark and quiet for app-added title. No text, typography, letters, logos, frame, UI, watermark, book mockup, or yellow/gold.

## PDF and layout polish

No runtime illustrations or supplied reference PNGs changed in this pass. The splash/adaptive-icon background configuration now uses the shell charcoal (`#1A1B26`); the existing icon and splash mark are preserved. Temporary visual-QA routes and public copies of original comic art are removed before export and APK packaging.
