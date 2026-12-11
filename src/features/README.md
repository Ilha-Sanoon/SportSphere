# Feature modules

Shared design tokens live in `src/theme`, and reusable interface components live
in `src/components`. When a feature is introduced, keep its screens, feature
types, and feature-specific components together under `src/features/<feature>`
(for example, `sports` or `favourites`).

Feature folders are added when they contain real work rather than empty
placeholders. Authentication keeps its screens, validation, API client, secure
storage, and Redux state together under `src/features/auth`. Expo Router route
files and authenticated navigation layouts live in `src/app`; feature screens
are rendered by those routes. Football discovery screens, TheSportsDB API
services, and league-selection state live in `src/features/discovery`.
Account-scoped persistent saved teams live in `src/features/favourites`.
Team share messages and validated deep-link destinations live in
`src/features/sharing`; Expo Router handles incoming custom-scheme URLs.
The device-wide appearance preference, Redux state, and AsyncStorage
persistence live in `src/features/theme`; shared palettes and dynamic style
hooks remain in `src/theme`.
