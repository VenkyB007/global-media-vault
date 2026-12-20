# TV Player Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the Cinewave TV player labelled Audio / Subtitles / Quality buttons with a side menu, an Auto / 1080p / 720p quality choice that the remote can reach, and clear slow-internet messages, matching the approved prototype.

**Architecture:** Keep the Leanback player (`PlaybackTransportControlGlue`). Labelled buttons come from a custom presenter set on the secondary-actions adapter. Choices open a right-hand side panel (new view in `PlayerOverlays.kt`) instead of today's cycle-on-click. Quality maps to ExoPlayer `trackSelectionParameters.setMaxVideoSize`. The server stops stripping 1080p from the master playlist for TV apps that have the Quality menu (≥ 1.15).

**Tech Stack:** Kotlin, androidx.leanback 1.0.0, media3 1.5.1 (TV app, `D:\apps\cinewave-tv`, no git). Node `node --test` (server, `D:\apps\cinewave`).

**Spec:** `docs/superpowers/specs/2026-12-20-tv-app-redesign-design.md`. Prototype: https://claude.ai/artifact/Cyc4yWAnbiVAWa5fwgdQ9G

## Global Constraints

- Must run on the OnePlus 32Y1: 1366×768, Android TV 9 (minSdk 26 stays), ~1 GB RAM. No blur, no autoplay video, no new heavy animation.
- Text ≥ 16 sp. Body 19–21 sp. A focused control turns solid white (#FFFFFF) with dark text (#0E1116).
- Quality labels exactly: `Auto (recommended)`, `Full HD · 1080p`, `HD · 720p`. Button label: `Quality · Auto · 1080p`, `Quality · Auto · 720p`, `Quality · 1080p`, `Quality · 720p`.
- Slow-internet notice text: `Slow internet: playing in HD (720p)`. Forced-1080p buffering prompt: title `Buffering at 1080p`, button `Switch to Auto`.
- Back closes the side panel first, then leaves the player (as today).
- App version 1.15 (versionCode 16). Build only. Publish (`build.ps1 -Publish`) only after the user approves.
- Server change keeps the 720p-only master for TV apps < 1.15 (they have no Quality menu).

## Review Focus

- A title with one audio track or no subtitles: the panel still opens and shows the one option (or "Off" only), never a toast dead end. Test in Task 3.
- A series episode change (`playItem`) keeps the chosen quality: the cap is re-applied to the new media. Test in Task 2 (preference survives) plus the manual check in Task 5.
- Auto caps to 720p after a stall, then the user picks 1080p: the cap must be lifted (Quality choice wins over the automatic cap). Test in Task 2.
- Over LAN the master has 1080p; over the internet for ≥ 1.15 it also has 1080p. 1.13/1.14 still get 720p only. Test in Task 1.
- Remote D-pad in the side panel: Up/Down move between options and Left/Right must not escape to the hidden controls row. Manual check in Task 5.

---

### Task 1: Server: keep 1080p for TV apps that can choose quality

**Files:**
- Create: `lib/tv-master.js`
- Create: `lib/tv-master.test.js`
- Modify: `server.js` (`servePackageAsset`, the `shortcut:` TV cap block)

**Interfaces:**
- Produces: `capMasterForTv(text: string, userAgent: string): string`. Returns `text` unchanged unless the UA is `CinewaveTV/<x.y>` with version < 1.15. Then it drops each `#EXT-X-STREAM-INF` whose `RESOLUTION` height > 720, with its URI line. If no variant would remain, returns `text` unchanged.

- [ ] **Step 1: Write the failing tests** in `lib/tv-master.test.js` (node:test). Use the Ramayana master as the fixture: two variants, `RESOLUTION=1920x1016` → `stream_1080p/index.m3u8` and `RESOLUTION=1280x678` → `stream_720p/index.m3u8`.
  - `CinewaveTV/1.13 (Android TV)` → output contains `stream_720p`, not `stream_1080p`.
  - `CinewaveTV/1.14 (Android TV)` → same as 1.13.
  - `CinewaveTV/1.15 (Android TV)` and `CinewaveTV/1.20 (Android TV)` → output === input.
  - Browser UA `Mozilla/5.0 …` → output === input.
  - A master with only a 1080p variant and UA 1.13 → output === input.
- [ ] **Step 2: Run** `node --test lib/tv-master.test.js`. Expected: FAIL, cannot find module `./tv-master`.
- [ ] **Step 3: Implement** `capMasterForTv` in `lib/tv-master.js` (move the loop from `servePackageAsset`, compare the version numerically as major/minor). In `servePackageAsset` replace the inline block with `content = Buffer.from(capMasterForTv(content.toString('utf8'), ua))` for `relPath === 'master.m3u8' && !lan`. Keep the `shortcut:` comment, updated: "pre-1.15 TV apps only; drop once they have updated".
- [ ] **Step 4: Run** `node --test lib/tv-master.test.js` → PASS. Run `node --check server.js` → no output.
- [ ] **Step 5: Commit** `git add -- lib/tv-master.js lib/tv-master.test.js server.js` then `git commit -m "Keep 1080p in the master for TV apps that have a Quality menu" -- lib/tv-master.js lib/tv-master.test.js server.js`. Do not restart the server yet: that happens in Task 5.

### Task 2: TV app: quality preference and cap logic

**Files:**
- Create: `app/src/main/java/in/co/nikolatesla/cinewave/tv/Quality.kt`
- Create: `app/src/test/java/in/co/nikolatesla/cinewave/tv/QualityTest.kt`
- Modify: `app/build.gradle` (add `testImplementation 'junit:junit:4.13.2'`, versionCode 16, versionName '1.15')
- Modify: `PlaybackFragment.kt` (stall handler from 1.14, `onPlaybackStateChanged`)

**Interfaces:**
- Produces:
  - `enum class QualityPref(val key: String) { AUTO("auto"), P1080("1080p"), P720("720p") }` with `companion fun from(key: String?): QualityPref` (unknown or null → AUTO).
  - `fun maxVideoHeight(pref: QualityPref, autoCapped: Boolean): Int`. Returns 720 for P720, Int.MAX_VALUE for P1080, AUTO → 720 if autoCapped else Int.MAX_VALUE.
  - `fun qualityButtonLabel(pref: QualityPref, playingHeight: Int): String`. Uses the exact labels in Global Constraints. Auto uses `playingHeight` (≥ 1000 → 1080p, else 720p).
  - `PlaybackFragment.applyQuality()`: sets `exo.trackSelectionParameters` max video size from `maxVideoHeight(pref, autoCapped)` (width Int.MAX_VALUE). Called on start, after every `load(...)` and after a choice.
  - Pref stored in `requireContext().getSharedPreferences("player", 0)` under `"quality"`.

- [ ] **Step 1: Write failing tests** in `QualityTest.kt`:
  - `from("1080p") == P1080`, `from(null) == AUTO`, `from("junk") == AUTO`.
  - `maxVideoHeight(AUTO, false) == Int.MAX_VALUE`, `maxVideoHeight(AUTO, true) == 720`, `maxVideoHeight(P1080, true) == Int.MAX_VALUE` (choice beats the automatic cap), `maxVideoHeight(P720, false) == 720`.
  - `qualityButtonLabel(AUTO, 1016) == "Quality · Auto · 1080p"`, `qualityButtonLabel(AUTO, 678) == "Quality · Auto · 720p"`, `qualityButtonLabel(P720, 678) == "Quality · 720p"`.
- [ ] **Step 2: Run** `./gradlew.bat testReleaseUnitTest --tests "*QualityTest*"` from `D:\apps\cinewave-tv`. Expected: FAIL, unresolved `QualityPref`.
- [ ] **Step 3: Implement** `Quality.kt`. In `PlaybackFragment`, replace the 1.14 stall block: on a real stall set `autoCapped = true` and call `applyQuality()` only when the pref is AUTO (Task 4 adds the notice and the 1080p prompt).
- [ ] **Step 4: Run** the same test command → PASS. `./gradlew.bat assembleRelease` → BUILD SUCCESSFUL.
- [ ] **Step 5:** No git in the TV project. Copy the APK to `CinewaveTV.apk` as `build.ps1` does, and note "Task 2 done" in the plan checkbox.

### Task 3: TV app: labelled buttons and the side panel

**Files:**
- Modify: `PlayerOverlays.kt` (new `class OptionsPanel`)
- Modify: `PlaybackFragment.kt` (`onCreateSecondaryActions`, `onActionClicked`, `updateActionLabels`, Back handling; remove `cycleAudio` / `cycleSubtitles`)
- Create: `app/src/main/java/in/co/nikolatesla/cinewave/tv/LabeledActionPresenter.kt`
- Modify: `res/values/strings.xml` (quality strings)

**Interfaces:**
- Consumes: `QualityPref`, `qualityButtonLabel`, `applyQuality()` from Task 2.
- Produces:
  - `class OptionsPanel(context: Context) : FrameLayout`, with `fun show(title: String, hint: String, options: List<Option>, onPick: (Option) -> Unit)`, `fun hide()` and `val isShowing: Boolean`. `data class Option(val id: String, val label: String, val sub: String, val selected: Boolean)`.
  - `class LabeledActionPresenter : Presenter`. It draws an `Action` as a rounded button (icon + `label1`), height 56 dp, text 19 sp. Unfocused `#232A35` / white text, focused `#FFFFFF` / `#0E1116`. Set via `adapter.presenterSelector = ClassPresenterSelector().addClassPresenter(Action::class.java, LabeledActionPresenter())` in `onCreateSecondaryActions`. SkipNext stays on the primary row with the stock presenter.
  - New action id `ACTION_QUALITY = 103L`.

- [ ] **Step 1: Implement `OptionsPanel`.**
  - Right-aligned, 460 dp wide, full height, background `#0E1116`. Title 28 sp bold, hint 18 sp `#A9B1BD`.
  - Option rows: min 64 dp, `#1A1F28`, focus white. A ✓ in `#3D8BFF` on the selected row. Label 21 sp bold, sub 16 sp.
  - Focus starts on the selected row. `nextFocusLeft` / `nextFocusRight` on each row point to itself, so the D-pad stays in the panel. `hide()` returns focus to the action that opened it.
- [ ] **Step 2: Wire the actions.**
  - Audio opens the panel with `si.audio`.
  - Subtitles opens the panel with "Off" plus `si.subtitles`.
  - Quality opens the panel with the three `QualityPref` options. Hints: `Auto picks the best picture your internet can play.` and `Your internet is slow right now. Auto keeps the movie playing.` (when `autoCapped`). Subs: `Sharpest. Needs about 8 Mbps` and `Smooth on slower internet · about 4 Mbps`. Auto's sub: `Now playing <h>p · switches by itself`.
  - Picking an audio or subtitle option reuses the existing switch code that the cycle functions called.
  - Picking a quality saves the pref, sets `autoCapped = false` when the pick is 1080p or 720p, and calls `applyQuality()`.
  - A one-option list still opens.
- [ ] **Step 3: Labels.** `updateActionLabels()` sets `Audio · <lang>`, `Subtitles · <lang|Off>` and `qualityButtonLabel(...)`. Refresh on `onVideoSizeChanged` so Auto shows the playing height.
- [ ] **Step 4: Back.** In `PlaybackActivity` / fragment key handling, Back with `panel.isShowing` calls `hide()` and consumes the key.
- [ ] **Step 5: Build** `./gradlew.bat assembleRelease testReleaseUnitTest` → BUILD SUCCESSFUL, tests pass.

### Task 4: TV app: slow-internet notice and the 1080p prompt

**Files:**
- Modify: `PlayerOverlays.kt` (a `NoticeChip` view and a `BufferPrompt` view)
- Modify: `PlaybackFragment.kt` (stall handler)

**Interfaces:**
- Consumes: `QualityPref`, `applyQuality()`, `autoCapped` (Task 2), `OptionsPanel.isShowing` (Task 3).
- Produces: `fun showSlowNotice()` (top-right chip with a wifi icon in `#F5A524`, auto-hides after 6 s, at most once per movie) and `fun showBufferPrompt()` / `hideBufferPrompt()`.

- [ ] **Step 1:** On a real stall (same detection as 1.14):
  - Pref AUTO and not yet capped: `autoCapped = true`, `applyQuality()`, `showSlowNotice()`.
  - Pref P1080: `showBufferPrompt()`. Its `Switch to Auto` button sets the pref to AUTO, sets `autoCapped = true`, calls `applyQuality()` and hides the prompt. The prompt hides by itself on `STATE_READY`.
  - Pref P720: nothing new.
- [ ] **Step 2: Build** → BUILD SUCCESSFUL.

### Task 5: Verify on an Android TV emulator at 1366×768, then hand over

**Files:** none new. Restart the server for Task 1's change (`run-server.ps1` after stopping the port-3000 process, when no stream or download is running).

- [ ] **Step 1:** `node --test` in `D:\apps\cinewave` → all pass. Restart the server. Check: `curl -A "CinewaveTV/1.15 (Android TV)"` on a package master returns 2 variants, and `CinewaveTV/1.14` returns 1.
- [ ] **Step 2:** Start an Android TV emulator (API 28) with a 1366×768 display. Install `CinewaveTV.apk`, sign in and play Ramayana. Check each item and note any failure:
  - The three labelled buttons are readable and the focused one is white.
  - Each panel opens. Up/Down moves, Left/Right stays in the panel, and Back closes it.
  - Quality 720p → `adb shell dumpsys media.metrics` or the player log shows 1280×678. Auto → back to 1080.
  - Next episode on a series keeps the quality choice.
- [ ] **Step 3:** Throttle the emulator network (`-netspeed` ~3 Mbps or `adb emu network speed 3000`). Check that Auto shows the notice and drops to 720p, and that forced 1080p shows `Buffering at 1080p` with `Switch to Auto`.
- [ ] **Step 4:** Report the results to the user. Ask before running `.\build.ps1 -Publish -Notes "New player: Quality menu (Auto/1080p/720p), labelled Audio and Subtitles, home-Wi-Fi streaming"`.
