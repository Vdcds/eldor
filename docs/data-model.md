# Data model

`src/db/schema.ts` defines format-independent library item, progress, locator, and annotation types. The first SQLite migration creates `library_items`, `reading_positions`, `collections`, `collection_items`, `annotations`, `bubble_regions`, and `import_records`, plus lookup indexes. `PRAGMA user_version` tracks schema upgrades. Foreign keys cascade dependent records when a library item is deleted. A collection stores item IDs in a join table. Progress is constrained to 0–1. Bubble region coordinates are normalized to 0–1 and include type, order, confidence, and source.

Import services and repositories are planned for Phase 3. The schema is initialized on native startup in Phase 1; no sample data is inserted. FTS tables will be added with progressive text indexing in Phase 6.
