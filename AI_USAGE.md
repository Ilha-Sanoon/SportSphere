# AI Usage Statement

I used AI tools as assistants while building SportSphere. I made the final
decisions, reviewed the suggested code, and tested the application myself.

## GitHub Copilot

I used GitHub Copilot in VS Code while implementing and debugging the app. It
helped me write and refine React Native screens, TypeScript types, Redux logic,
API calls, and tests. When I encountered a bug, I used Copilot to trace the
related code and suggest a focused fix. I checked its suggestions against the
existing project before keeping them.

## ChatGPT

I used ChatGPT to plan the project in smaller development phases, troubleshoot
issues, and explain technical topics in simple terms. This included help
understanding Expo Router routes, API responses, persistent storage, and the
difference between development links and links handled by an installed app.
Those explanations helped me decide what to investigate; I verified changes
against the project and tested them rather than treating AI answers as proof.

## Manual Testing and Code Review

I ran the app on my Android phone during development and checked the main
screens and navigation. I tested sharing Arsenal and Aston Villa from the team
details screen through WhatsApp. I also reviewed AI-generated changes by
checking the affected files and API fields, comparing changes with the
assignment requirements, and running the project's available code checks.

## TheSportsDB Image Field Correction

During debugging, I found that the app was using outdated TheSportsDB image
field names. I checked the API response and corrected the team badge field
from `strTeamBadge` to `strBadge`, and the banner field from `strTeamBanner` to
`strBanner`. The app now uses the field names returned by TheSportsDB, with a
fallback for teams whose images are missing or fail to load.

## React and React DOM Compatibility

I encountered a dependency conflict between `react` and `react-dom` while
preparing an Android build. I resolved it by aligning both packages to
matching versions compatible with the project's Expo SDK. After resolving the
conflict, I was able to generate the standalone Android APK successfully.

## Expo Go and Standalone Deep Links

Expo Go uses a temporary development URL to open app routes, so a custom
`sportsphere://` link is not handled in the same way as it is by an installed
app. I used a standalone Android APK to test the custom scheme. The installed
SportSphere app can receive links such as `sportsphere://team/<teamId>` and
open the matching team details route. This also let me distinguish temporary
Expo Go links from links intended for the installed app.
