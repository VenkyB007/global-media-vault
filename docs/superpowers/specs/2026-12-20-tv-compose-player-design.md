# TV player in Compose for TV — design

## Intent

The 1.15 player still uses Leanback's own layout. The user wants the player to look like the option 3 mock-up on the "Cinewave TV player options" canvas (https://claude.ai/artifact/NtvNNbEDP8EqSC3ZbJywvf, artboard `Compose.dc.html`).

That look:
- the title, and chips for year, audio and quality, in the lower part of the picture;
- a thick rounded light-blue (#A8C7FA) seek bar with the times under both ends;
- round Pause, −10 and +10 buttons on the left;
- Audio, Subtitles and Quality pills on the right;
- a focused button turns white, grows to 1.1× and glows.

The user chose this option knowing the cost: a bigger APK, a slower start and more memory on the 1 GB OnePlus Y 32" (Android TV 9).

## Goals

- The player screen matches the option 3 mock-up at 1366×768.
- Everything 1.15 does keeps working:
  - the Audio, Subtitles and Quality choices, in side panels;
  - the Auto quality drop to 720p on a stall;
  - the slow-internet notice and the forced-1080p buffering prompt;
  - the LAN fast path;
  - up-next;
  - progress reporting.
- Remote:
  - OK pauses and plays.
  - Left/Right on the seek bar skip 10 s.
  - Up/Down move between the seek bar and the button row.
  - Any key shows the controls; they hide after 5 s without input.
  - Back closes a panel, then hides the controls, then leaves the player.

## Non-goals

- Home, details, search and the other screens stay Leanback.
- No new player features: no speed control, no thumbnails on the seek bar.

## Anti-goals

- The player must not crash or stutter on the 1 GB OnePlus. Playback smoothness beats animation polish: if the focus glow or scale animation costs frames there, drop the animation and keep the static focused look.

## Approaches considered

1. **Our own controls with plain Android views.** Matches the mock-up, light. Not picked.
2. **Restyled ExoPlayer control bar.** Least code, but it fights custom buttons. Not picked.
3. **Compose for TV (picked by the user).** Modern look with focus animations built in. Cost: about 3–5 MB, a slower start and more memory, and two UI toolkits in one app.

## Decisions (Claude's calls, correctable)

- **What moves to Compose:** only the player screen. A plain Fragment hosts a ComposeView. The video is ExoPlayer drawing into a media3 `PlayerView` with its own controls off, embedded through `AndroidView`.
- **What stays:** the playback logic from `PlaybackFragment` moves over intact:
  - `Quality.kt`, the stall handling, track selection, the LAN URL, up-next and progress reporting;
  - the existing `QualityTest` must still pass.
- **Overlays move to Compose too:** the options panel, the notice chip, the buffering prompt and the up-next card are rebuilt in Compose with the option 3 styling. One focus system for the whole screen.
- **Libraries:** Compose BOM, `androidx.tv:tv-material`, `activity-compose`, plus the Kotlin Compose compiler plugin 2.1.20. Exact versions are pinned in the plan.
- **Version:** ship this as 1.15 in place of the unpublished Leanback 1.15. The server's ≥1.15 rule (full 1080p master) needs no change.
- **Budgets, checked on the emulator at 1366×768 with 1 GB RAM:**
  - the APK grows by no more than 6 MB;
  - the player opens and starts playing with no ANR;
  - no dropped-frame warnings while the controls animate.

## Left to the builder

- The Compose structure.
- Animation timings.
- How the 5 s auto-hide timer is reset.
