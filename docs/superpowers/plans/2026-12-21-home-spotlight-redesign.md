# Home Spotlight Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the web home's hero carousel and repetitive rows with the approved Ambient Spotlight, wide Continue Watching, Just added, Movie Roulette and Collections.

**Architecture:** Pure selection logic (moods, teaser, roulette filter/pick, collections, badges) lives in a new `public/home-logic.js` (ES2015, UMD: `window.HomeLogic` in the browser, `module.exports` in node) with `node --test` tests. `public/app.js` builds the DOM in `renderBrowseHome()` using it; styles in `public/style.css`. No server changes.

**Tech Stack:** Plain browser JS, CSS, node:test, esbuild legacy build (`npm run build:legacy`).

**Spec:** `docs/superpowers/specs/2026-12-21-home-spotlight-redesign-design.md`

## Global Constraints

- `public/home-logic.js` must parse on Chrome 51 (ES2015): no `?.`, `??`, async, object spread.
- Load order in `public/index.html`: `home-logic.js` before `app.js` in BOTH the modern and legacy script lists; bump the `?v=` cache keys of app.js / app.legacy.js to `home1`.
- Respect `reducedMotion()` (includes the iOS `lite` class): no reel animation, no glow cross-fade; skip the blur layer under `html.lite`.
- Keep: Coming soon shelf, Web Series shelf, shared folder / uploads shelves, A–Z grid, Theatre nav button, "Watch together" button.
- Remove from home: Top 10 shelf, genre shelves, language shelves, "Movies" shelf, the old hero carousel.
- Mood map (spec): laugh = Comedy; thrill = Action, Thriller, Crime, Mystery, Horror, Science Fiction, Adventure; love = Romance; feel = Family, Comedy, Drama, Music, Animation.

## Review Focus

- Empty / tiny library (0–2 titles): no section may render empty or throw; Roulette hidden when its pool is empty.
- Titles with no backdrop: Spotlight falls back to the poster (`/thumb/<id>?v=poster`), rail still works.
- Series in Spotlight / Roulette: Play goes to the next-up episode via `playEpisode(group, item)`.
- Library re-render while the reel spins (progress poll): the spin timer must be cleared by `clearBrowseHome()` and not throw on a detached node.
- Old Android WebView (Chrome 66) parse of home-logic.js.

---

### Task 1: Pure home logic

**Files:**
- Create: `public/home-logic.js`
- Test: `lib/home-logic.test.js`

**Interfaces — Produces (all on `HomeLogic`):**
- `moodsOf(genres: string[]) -> string[]` (subset of `['laugh','thrill','love','feel']`)
- `MOODS: [{id: null|'laugh'|..., label}]` = Any, Make me laugh, Thrill me, Romance, Feel-good
- `teaser(overview: string) -> string` first sentence, max 140 chars (cut at word + '…'), '' for empty
- `roulettePool(titles, {mood, lang}) -> titles` where a title is `{key, genres, languages, ...}`; mood null/lang null = any
- `pickIndex(len: number, rand = Math.random) -> number` (-1 when len 0)
- `reelSteps(len, target) -> number[]` sequence of indices the reel shows, ending at `target`, length >= 2*len, delays not included
- `addedBadge(addedMs, nowMs) -> 'TODAY'|'NEW'|''` (TODAY since local midnight, NEW within 14 days)
- `buildCollections(titles, nowMs) -> [{id, name, sub, titles}]` max 4, each >= 3 titles, rules from spec (language this week 14 days; "Hollywood in X": originalLanguage English and languages contains X; "X gems": rating >= 8 in X; mood collections "Edge of your seat"(thrill), "Feel-good picks"(feel), "Love stories"(love), "Laugh out loud"(laugh)); no two collections with identical title sets.

- [ ] Step 1: write tests for each function (mood map incl. Comedy in laugh+feel, teaser cut, pool filters, pickIndex bounds with injected rand, reelSteps ends at target, badge midnight boundary, collections min-3 / max-4 / dedupe / empty input).
- [ ] Step 2: run `node --test lib/home-logic.test.js` → FAIL (module missing).
- [ ] Step 3: implement.
- [ ] Step 4: run → PASS; `node -e` parse check under `--no-harmony`-free ES2015 via esbuild `target: chrome51` transform must not change syntax errors.
- [ ] Step 5: commit.

### Task 2: Spotlight (replaces hero)

**Files:** Modify `public/app.js` (`renderBrowseHome`, new `buildSpotlight(entries)`), `public/style.css`, `public/index.html` (script order, cache keys).

**Interfaces — Consumes:** `pickHeroEntries` (widen to 12 slides), `buildHeroSlide` facts logic (reuse kicker/meta/playLabel code by extracting `heroFacts(entry, fresh)`), `mountTrailer`, `trailerMuteButton`, `trailersAllowed`, `myListButton(ref)`, `#theatre-btn`.

- [ ] Layout: `.spot` section: blurred glow `<img class="spot-glow">`, `.spot-main` (text column + framed `.spot-frame` with backdrop img and trailer host), `.spot-rail` of poster buttons (`aria-pressed`). Selecting a rail item re-renders text/frame in place (no full re-render), restarts trailer timer.
- [ ] Buttons: Play/Resume (existing play logic), Watch together (clicks `#theatre-btn`, hidden if that button is hidden), My List (`myListButton`), More info (`openInfoSheet`/`openSeriesSheet`).
- [ ] Phone (<720px): frame becomes the full-width top image with text below; rail scrolls.
- [ ] Verify in Chrome at 127.0.0.1:3000: rail click swaps title/backdrop/glow; trailer starts after delay; no console errors.
- [ ] Commit.

### Task 3: Continue watching (wide) + Just added

**Files:** `public/app.js` (`buildShelves`, new `buildContinueWide(shelf)`, `buildJustAdded(list, groupIndex)`), `public/style.css`.

- [ ] Continue watching: 16:9 cards (backdrop, else frame thumb), white play circle, title, `shelfDetail(item,{resume:true})`, progress bar; click resumes (same as current tile click). Grid 4 columns desktop, rail on phone.
- [ ] Just added: `recentShelf` with `since = now-14d`, `limit 12`, badge from `HomeLogic.addedBadge`; final tile "Can't find a movie? Request it" clicks `#request-btn` if visible else `#open-downloads`; tile hidden if both hidden.
- [ ] Remove Top 10, Movies, genre and language shelves from `buildShelves` (keep coming, series, albums, uploads).
- [ ] Verify in Chrome; commit.

### Task 4: Movie Roulette

**Files:** `public/app.js` (new `buildRoulette(titles)`), `public/style.css`.

- [ ] Title model per entry: `{key, entry, genres, languages, rating, runtimeLabel, overview, poster, backdrop}` from `entryFacts`; pool = ready (not `stillEncoding`) films + series.
- [ ] UI per spec: mood chips (`HomeLogic.MOODS`), language chips (Any + languages present in pool, max 5 by count), Spin button, reel (prev / centre / next posters), result: blurred centre + "?", clue chips, teaser, Play it blind / Reveal it / Spin again; `aria-live="polite"` on result.
- [ ] Spin: `HomeLogic.reelSteps` driven by `setTimeout` with easing delays (50ms → ~310ms); timer stored in module `rouletteTimer`, cleared in `clearBrowseHome()` and at start of `renderBrowseHome()`. Reduced motion: jump to result.
- [ ] Section hidden when pool < 3.
- [ ] Verify spin/reveal/play in Chrome; commit.

### Task 5: Collections

**Files:** `public/app.js` (new `buildCollectionsSection(titles)`), `public/style.css`.

- [ ] Cards from `HomeLogic.buildCollections`: three fanned posters fully inside, blurred backdrop tint, name + sub. Click toggles an inline poster rail under the grid (reuse `buildShelf({id:'col:'+id, title, entries})`); click again or another card replaces it. Ruling: inline rail instead of a filtered grid view (no new view state).
- [ ] Verify; commit.

### Task 6: Build, cross-browser check

- [ ] `npm run build:legacy`; `node --test` all green.
- [ ] Chrome desktop + 390px width: every section renders, no console errors.
- [ ] WebKit iPhone smoke test (`tools/webkit-test`) loads home without crash.
- [ ] Restart server (only with 0 streams) is NOT needed for static files; hard-refresh only.
- [ ] Commit.
