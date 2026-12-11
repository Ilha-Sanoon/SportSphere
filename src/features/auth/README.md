# Authentication

The authentication feature uses DummyJSON with React Hook Form and Zod for
validation, Redux Toolkit for in-memory user/session state, and Expo SecureStore
for authentication tokens. Only the access and refresh tokens are persisted;
the profile is fetched again when restoring a saved session.

Login uses `POST https://dummyjson.com/auth/login`. For manual testing, use the
documented DummyJSON demo account:

- Username: `emilys`
- Password: `emilyspass`

Registration calls `POST https://dummyjson.com/users/add`. DummyJSON simulates
this request and does not save new accounts, so the submitted details cannot be
used to log in. After the simulated request succeeds, Expo Router returns to
Login and displays this limitation.

Tokens are stored as one JSON value through SecureStore. On app launch, the
saved access token is checked with `/auth/me`; an expired access token is
refreshed with `/auth/refresh` when possible. Signing out deletes the secure
token entry. Authentication screens live in `src/features/auth/screens`, while
Expo Router layouts and route files live in `src/app`.
