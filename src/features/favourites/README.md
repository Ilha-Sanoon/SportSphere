# Favourites

Favourites are stored as non-sensitive team summaries in AsyncStorage, under a
versioned key scoped to the authenticated user's ID. SecureStore remains
reserved for authentication tokens. The authenticated route layout hydrates
the current account before enabling favourite controls; storage listeners
persist changes only after hydration succeeds.

The saved summary includes the team ID, name, badge/logo URLs, country, and
league so the Favourites tab can render without a network request. Storage
errors are surfaced with retry actions. Signing out clears the in-memory
favourites without deleting the account's stored list.
