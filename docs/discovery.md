# Phase 0 discovery and design extraction

## Repository state

The pre-bootstrap recursive inventory found `ELDOR_ASTRA_MASTER_BUILD_PLAN.md`, eight 863 × 1822 phone mocks, three 1122 × 1402 design sheets, and no application source, dependencies, fonts, SVGs, PDFs, or existing project instructions. `.git`, `.agents`, and `.codex` were empty directories. There is no Git repository yet.

## Extracted visual rules

- The identity board, component board, and master plan agree on forest `#1F3B2E`, antique gold `#C9A962`, parchment ivory `#FAF7EE`, charcoal `#1F1F1F`, muted sage, and fog gray. Use the exact plan values for code tokens where the printed boards vary slightly.
- Playfair Display carries the Eldor wordmark and literary headings. Inter carries controls, metadata, and navigation. The serif should have generous breathing room rather than appear on every label.
- The light interface is ivory and paper with deep green primary actions. Gold is a small literary accent, focus cue, or progress cue. The reader switches to near-black with restrained elevated chrome.
- Phone layouts use about 20 px horizontal insets, large but controlled rounded surfaces, 2:3 covers, soft borders, and only a few shadows. Cards should be used where they group content, not around every element.
- Repeated motifs are the leaf, scenic mountain/castle landscape, book, and thin gold rule. There are no separate runtime exports for these illustrations.
- The reference named `home.png` is a series detail screen. The plan's editorial Home screen has no direct phone mock; it should be derived from the provided card and typography patterns in `assets 3 .png` and the hierarchy in section 10 of the plan.
- The reader mock shows top metadata and a four-action bottom toolbar. Bubble Zoom dims the page, enlarges one dialogue bubble while preserving surrounding panels, and uses gold only for the active focus. It is distinct from a fullscreen crop.
- The asset sheets include example commercial covers. Runtime fixtures must instead use original titles and art.

## Phase sequence

1. **Phase 0:** preserve references, record inventory, document visual decisions, and bootstrap Expo in a temporary directory before merging it into the project.
2. **Phase 1:** establish strict TypeScript, Expo Router, aliases, local fonts, semantic theme tokens, primitives, a five-tab navigation shell, SQLite schema and initialization, lint/format gates, and a token-only Home placeholder.
3. **Later phases:** create the polished static shell, then local import/persistence, reader adapters, Bubble Zoom, search and annotations, and hardening in the order required by the master plan.

## Foundation boundaries

The Phase 1 Home is explicitly a placeholder to prove routing, fonts, tokens, and primitives. It will not present fixture stories as an implemented library. Importing and rendering document formats remain later-phase work.
