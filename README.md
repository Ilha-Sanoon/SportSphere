# SportSphere

**IN3210 Mobile Applications Development — Assignment 2**  
**Index number ending:** 84  
**Domain:** Sports  
**Compulsory twist:** Share & Deep Link  
**Bonus feature:** Persistent Dark Mode

## Project Overview

SportSphere is a mobile app for discovering soccer teams and leagues. Users
can explore team profiles, save favourites, and share a team with a link that
opens its profile in SportSphere.

The project demonstrates a complete mobile app workflow: validated sign-in,
remote sports data, locally persisted user preferences, and navigation to a
specific team from a shared deep link. Its focus is the sports discovery
domain, with football (soccer) teams and leagues supplied by TheSportsDB.

## Features

- Login and registration forms with field validation.
- Authentication access and refresh tokens stored with Expo SecureStore.
- Soccer league and team discovery, including team profiles.
- Loading, error, retry, and empty states for data and storage operations.
- Add and remove favourite teams.
- Favourites persisted on the device and scoped to the signed-in user's ID.
- Native team sharing with a custom deep link to the team profile.
- Persistent light/dark appearance preference.
- Session restoration, token refresh when possible, and logout.

## Screenshots

The screenshots below show the app on a mobile-sized display. They use a
consistent display width, with their original aspect ratios preserved.

### Sign in and discovery

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/login.jpeg" width="200" alt="SportSphere login screen"><br><sub>Login — validated sign-in form</sub></td>
    <td align="center"><img src="docs/screenshots/home.jpeg" width="200" alt="SportSphere discovery home screen"><br><sub>Home — discover leagues and teams</sub></td>
    <td align="center"><img src="docs/screenshots/team-details.jpeg" width="200" alt="SportSphere team details screen"><br><sub>Team details — club profile and actions</sub></td>
  </tr>
</table>

### Favourites and sharing

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/favourites.jpeg" width="200" alt="SportSphere favourites screen"><br><sub>Favourites — saved teams</sub></td>
    <td align="center"><img src="docs/screenshots/share-team.jpeg" width="200" alt="SportSphere team sharing screen"><br><sub>Share team — native sharing options</sub></td>
  </tr>
</table>

### Deep links and appearance

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/deep-link.jpeg" width="200" alt="SportSphere deep link screen"><br><sub>Deep link — open a shared team profile</sub></td>
    <td align="center"><img src="docs/screenshots/dark-mode.jpeg" width="200" alt="SportSphere in dark mode"><br><sub>Dark mode — persistent appearance preference</sub></td>
  </tr>
</table>

## Technology Stack

| Technology | Purpose in SportSphere |
| --- | --- |
| React Native | Builds the cross-platform mobile interface from native components. |
| Expo | Provides the application runtime and mobile development tooling. |
| TypeScript | Adds static types to application code and API data. |
| Expo Router | Defines file-based routes, authenticated groups, tabs, and team deep links. |
| Redux Toolkit | Manages authentication, discovery selection, favourites, theme state, and app-wide state. |
| RTK Query | Fetches and caches sports data and exposes request status and refetch actions. |
| React Hook Form and Zod | Manage login/registration forms and validate submitted values. |
| Expo SecureStore | Persists authentication tokens in device secure storage. |
| AsyncStorage | Persists non-sensitive favourites and the appearance preference on the device. |
| Feather icons (`@expo/vector-icons`) | Supplies Feather icons used throughout the interface. |
| Jest (`jest-expo`) | Runs focused tests for storage, Redux behavior, and team sharing. |
| ESLint (`eslint-config-expo`) | Checks code against the Expo ESLint configuration. |
| EAS Build | Provides cloud build configuration; the `preview` profile is set up for internal Android APK distribution. |

## API Integration

### Authentication: DummyJSON

Login uses the DummyJSON authentication endpoints. The app validates the
returned profile and tokens, stores the access and refresh tokens in
SecureStore, and checks the current user when restoring a saved session. If the
access token is no longer accepted, the app attempts to refresh it.

Registration sends the submitted details to DummyJSON's `/users/add` endpoint.
This endpoint simulates creating a user; it does **not** persist new accounts.
As a result, a registration response does not create credentials that can be
used to log in later.

For manual login testing, the repository documents the DummyJSON demo account:
`emilys` / `emilyspass`. An internet connection is required for API requests.

### Sports data: TheSportsDB

The discovery feature uses TheSportsDB's free v1 API to:

- Retrieve soccer leagues.
- Retrieve teams for a selected league.
- Retrieve a team's details using its team ID.

TheSportsDB is a suitable choice for this sports-focused assignment because it
provides structured sports data, including leagues, team identifiers, badges,
countries, stadium information, and team descriptions. The team ID also gives
the app a stable value to use when loading a shared team profile.

RTK Query manages request state and caching. Screens show loading, error, and
empty states as appropriate, offer retry actions after failed requests, and
support pull-to-refresh where applicable.

## Architecture Overview

The app uses a feature-based structure: each feature groups the code relevant
to it, such as screens, services, state, types, components, or tests. Expo
Router route files in `src/app/` connect URL paths to feature screens; shared
UI components and design tokens live outside the route tree.

```text
Expo Router routes
        |
Feature screens and shared components
        |
Redux Toolkit state and RTK Query
        |
External APIs and device storage
```

```text
src/
  app/                 Expo Router routes, layouts, and tab navigation
  components/          Shared interface components and request states
  features/
    auth/              Authentication, form validation, and secure token storage
    discovery/         League/team API, discovery screens, and selection state
    favourites/        Favourite controls, Redux state, and per-user storage
    sharing/           Team deep-link and share-message helpers
    theme/             Theme state, persistence, and related tests
  theme/               Shared colors, spacing, typography, and theme hooks
```

The root layout creates the Redux store provider and starts theme and session
restoration. The authenticated route layout requires a restored or signed-in
user and hydrates that user's favourites before showing the app. RTK Query
fetches league and team data for the discovery screens. Team details combine
the API result with favourite controls and the native share sheet.

## Technical Key Decisions

- **Feature-based code organization:** Feature-specific screens, services,
  state, and types stay together, while shared UI and theme tokens remain
  reusable.
- **RTK Query for remote sports data:** It provides request state, caching, and
  refetch behavior for league and team endpoints.
- **Separate storage by data sensitivity:** SecureStore holds authentication
  tokens; AsyncStorage holds non-sensitive favourites and the theme setting.
- **ID-based team links:** Shared links contain a team ID, so the app fetches
  the latest profile instead of embedding stale team data in the URL.

## Share & Deep Link

Team profiles can be shared from the native share sheet. A shared link points
to `/team/<teamId>` and the app loads the profile from TheSportsDB using that
ID; the link does not contain a copy of the team data.

Installed builds use the `sportsphere://` scheme configured in `app.json`.
During Expo Go development, the app creates a development URL using the active
runtime. Those development URLs are temporary and are not permanent public
links. If development URL generation fails, the app shares a
`sportsphere://team/<teamId>` fallback and notes that the SportSphere APK must
be installed to open it.

## Persistent Dark Mode

Users can switch between light and dark appearance from the Account tab. The
selected mode is saved in AsyncStorage and restored when the app starts. Theme
storage errors are surfaced in the interface with a retry action.

## Getting Started

1. Install the project dependencies with `npm install`.
2. Start the Expo development server:

   ```sh
   npm run start
   ```

3. Use the Expo CLI prompts to open the app on a connected device, emulator, or
   supported development environment.

The project also provides these platform scripts:

```sh
npm run android
npm run ios
npm run web
```

## Validation Commands

Run the existing tests, lint check, and TypeScript check with:

```sh
npm test
npm run lint
npx tsc --noEmit
```

## Android APK

The Android APK was successfully generated with EAS Build and installed on an
Android device. The `preview` profile in `eas.json` is configured for internal
distribution with an APK build type. The installed app registers the
`sportsphere://` scheme used by permanent team deep links.
