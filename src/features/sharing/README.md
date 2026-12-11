# Team sharing and deep links

The team details screen creates links with `expo-linking` and shares them using
React Native's native share sheet. Expo Router maps incoming `/team/[teamId]`
links to the existing details route, which validates the ID and fetches team
data through RTK Query. No team summary is embedded in the link.

The authenticated route guard preserves a bounded team ID as a login return
parameter. After SecureStore session restoration or a successful login, the
auth layout returns to that team route; malformed IDs reach the details
screen's validation state instead of becoming arbitrary navigation paths.

The app selects `exp` or `exps` from the active Expo Go runtime URI and asks
`expo-linking` to append the current development server and `/--/` route path.
Installed builds use the configured `sportsphere` scheme. Expo Go links are
temporary development URLs and should not be shared as permanent links. If
development URL creation fails, sharing falls back to `sportsphere://` and
adds a note that the APK must be installed. The original error and stack are
logged in development. The `preview` EAS profile is configured to produce an
APK; no build is started by this feature.
