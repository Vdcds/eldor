# ADR 0002: Keep formats behind reader adapters

Accepted as the Phase 4 boundary. CBZ, PDF, EPUB, and CBR differ in pagination, text extraction, and rendering. Each adapter will expose common metadata, section, locator, restore, and lifecycle operations, with specialized capability interfaces for paged or reflowable behavior. Reader controls and Bubble Zoom will depend on these contracts rather than parsing files in screens.
