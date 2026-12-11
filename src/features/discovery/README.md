# Football discovery

The discovery feature uses RTK Query with TheSportsDB's free v1 API to load
soccer leagues, teams by league, and team details. The current league selection
is held in Redux memory so the Discover and Leagues tabs stay in sync.

The authenticated Expo Router group contains Discover, Leagues, and Account
tabs, with team details pushed above the tab navigator. Favourites and custom
team-sharing links are intentionally not part of this phase.
