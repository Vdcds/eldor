# Eldor working order

Before changing source in a new session, read `ELDOR_ASTRA_MASTER_BUILD_PLAN.md`, `docs/asset-manifest.md`, `docs/architecture.md`, `docs/design-system.md`, and `docs/current-status.md`, then inspect Git state if this directory has been initialized as a repository.

Keep the supplied reference PNGs untouched. Update the asset manifest when assets change. Follow the plan's phase order and feature-first structure. Use semantic theme tokens and shared primitives. Keep route files thin and the reader separate from the application shell. Run typecheck, lint, design lint, tests, web export, and Expo Doctor for meaningful milestones; record known limits in current status.
