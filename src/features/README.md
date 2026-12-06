# Feature modules

Shared design tokens live in `src/theme`, and reusable interface components live
in `src/components`. When a feature is introduced, keep its screens, feature
types, and feature-specific components together under `src/features/<feature>`
(for example, `sports` or `favourites`).

Feature folders are added when they contain real work rather than empty
placeholders. Routing, navigation, services, and application state are
intentionally outside this phase.
