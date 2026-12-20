# Cinewave TV app redesign: design

Prototype: https://claude.ai/artifact/Cyc4yWAnbiVAWa5fwgdQ9G (1366×768, arrow keys act as the remote)

## Why
TV viewers can't change quality with the remote, and the player shows only small icon buttons with no labels. Buffering shows a spinner with no explanation. The app must play smoothly on every TV, above all the OnePlus Y-series 32" (32Y1: 1366×768, Android TV 9; Y1S: Android TV 11, 1 GB RAM).

## Research (popular OTT TV apps)
- Netflix: big labelled player buttons. Audio and subtitles in one menu (2026 test). Next episode button.
- Prime Video: vertical left menu (Home, Find, Live, My Stuff). Large hero ("Super Carousel").
- JioHotstar: automatic quality plus a manual quality choice. Indian plans are sold by resolution (720p / 1080p).
- Shared patterns: focus shown by a strong highlight, Back always closes the topmost layer, Continue watching is the first row.

## Goals
- Player: labelled buttons for Audio, Subtitles and Quality. Quality is Auto / 1080p / 720p and the button shows the current one. A seek bar where Left/Right skip 10 s.
- Slow internet: Auto drops to 720p and says so in a small notice. Forced 1080p that buffers offers "Switch to Auto".
- Home: left menu with labels, a hero with "Resume", Continue watching first, then language and recent rows.
- 10-foot readability at 1366×768: text ≥16 px (body 19–21 px), the focused element turns solid white.

## Non-goals / anti-goals
- No blur, autoplaying hero video, heavy animation or large images on budget TVs (1 GB RAM).
- No new server features beyond the quality choice. A 480p rung is not in scope.

## Approaches
1. Keep Leanback, restyle its playback controls and add a Quality action (chosen for the first step). It is the least code, and Leanback's D-pad focus already works on Android TV 9.
2. Custom Compose-for-TV UI. Best look, but heavier on 1 GB TVs and a rewrite.
3. A WebView UI. Rejected: the old Android 9 WebView (Chrome 66) and its memory use on budget TVs.

## Left to the builder
Exact Leanback styling, Kotlin structure, and the stall threshold (1.14 caps at 720p on the first stall).
