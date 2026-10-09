# Idea: store CMAF packages on Telegram (cold storage)

_Discussion captured 2026-09-02. Not implemented. Revisit later._

## Question

Once a package is built from the original media, is streaming served only from the package?
Can packages therefore be moved off the vault disk to free online storage (Telegram)?

## Findings: what reads the package vs the original

**Yes: once a package is ready, streaming uses only the package.**
The player calls `/hls/{id}/info`; if `packageReady` is true it loads Shaka Player
against the package master playlist under `data/packages/{id}/`. Video rungs, every
audio track and embedded subtitles are extracted into the package at build time, so
playback and audio/subtitle switching never open the original file.
Packaging is enqueued for every uploaded video and re-triggered for packages that
are missing or built with an old ladder.

**The original is still read in these cases:**

- Before the package is ready: multi-audio / non-browser formats go through live HLS
  transcode from the original; plain browser-playable single-track videos are served
  directly from the original via `/media/{id}`.
- Shaka fails at runtime: player falls back to live HLS from the original mid-film.
- Download and "Open with": both hit `/media/{id}` (original file).
- Subtitle autosync: `subSync.measure` runs against the original audio, not the package.
- Thumbnails / posters: generated from the original at upload time, then cached.
- Package health checks: `packageMissesTopRung` may re-probe the original if the
  manifest lacks video dimensions.
- Package rebuilds: any forced repackage or a pruned/corrupted package needs the original.

## Telegram limits (checked 2026-09-02)

- User account over MTProto (what `telegram-bot/` already uses via GramJS `telegram`
  package + StringSession): uploads up to **2 GB** per file, **4 GB with Premium**.
  No published total storage cap.
- Bot API: 50 MB upload / 20 MB download limit. Do not use it for this. Stick with
  the existing user session.

## What a package looks like on disk

Example: Friends S01E07 (22 min, 1080p + 720p ladder, one audio track):

| Part | Files / size |
|---|---|
| whole package | ~670 files |
| stream_1080p | 222 segments, 628 MB, segments 2-5 MB each |
| stream_720p | 314 MB |
| target segment duration | 7 s |

A feature film is well over a thousand files.

## Why "one message per segment" would not work

- Flood limits: Telegram throttles bursts of uploads/downloads per account.
  Thousands of small uploads hit FLOOD_WAIT; a player fetching a segment every
  few seconds per viewer would too.
- Latency: each segment fetch becomes a Telegram round trip. Seeking and quality
  switching would feel slow; Shaka errors would kick viewers to live HLS from the original.
- Thousands of file ids to track per movie.

## Workable design: one archive per package, Telegram as cold storage

1. On package completion, zip the whole `data/packages/{id}` folder.
   Split into parts under 2 GB if needed.
2. Upload parts to a private channel via the existing GramJS user session.
3. Keep a small local index: item id -> Telegram message ids (+ part sizes, checksum).
4. When a movie is opened and its package is not local:
   - server downloads + unpacks the archive back into `data/packages/{id}`,
   - meanwhile the player uses live HLS from the original (it already does this while
     a package is "pending"),
   - once unpacked, `/hls/{id}/info` reports ready and the player switches to Shaka.
5. Local package cache with a configurable size cap; evict least-recently-watched
   packages (delete local folder, keep Telegram copy + index entry).
6. Download from Telegram is typically tens of MB/s, so ~1 GB lands in a minute or two.

Hooks in code: `lib/package-pipeline.js` (`processItem` completion, `getInfo`,
`isPackagePlayable`, `deletePackage`), `server.js` (`serveHlsInfo`, `servePackageAsset`),
`telegram-bot/bot.js` (existing `tgClient.sendFile` usage).

## Caveats

- Telegram ToS: not formally endorsed as bulk storage; accounts doing heavy automated
  transfers occasionally get restricted. Keep originals (or another copy) of anything
  that cannot be rebuilt.
- Packages are rebuildable from originals, so losing a package is a re-encode, not
  data loss. That makes Telegram a reasonable tier for packages specifically.
- Decide: do originals stay local? (They must for downloads, subtitle autosync,
  HLS fallback and repackaging.)

## Open decisions

- [ ] Originals stay on the vault? (recommended yes)
- [ ] Cache size cap for local packages
- [ ] Upload immediately on package completion, or only when disk pressure?
- [ ] Private channel vs Saved Messages for storage

---

# Hosting, OTT architecture, and ads (discussion 2026-09-02)

## Can Cinewave be hosted in the cloud for free?

Not realistically beyond the current setup. The vault PC (GPU encoding + file serving)
behind a free Cloudflare Tunnel on nikolatesla.co.in *is* the free option. Video needs
disk, egress bandwidth and a GPU; free tiers give none of those in useful amounts.

| Option | Free allowance | Why it falls short |
|---|---|---|
| Render / Railway / Fly.io | small container, sleeps when idle | tiny disk, egress in low GBs, no GPU |
| Oracle Cloud Always Free | 4 ARM cores, 24 GB RAM, 200 GB disk, 10 TB egress/month | best free compute, but no GPU (slow x264 packaging), 200 GB ≈ 100 h of packages |
| Cloudflare R2 | 10 GB storage, unlimited egress | storage cap only |

Caution: Cloudflare free plan tolerates personal video through a tunnel, but heavy video
traffic is what they historically steered toward paid products (Stream / R2). Keep it
modest or move segments to R2.

## How Netflix / Hotstar / Prime / Aha / Sun NXT do it

Same pipeline Cinewave already implements:

1. Encode once per title into an ABR ladder (H.264 / HEVC / AV1; Netflix tunes per title),
   package to CMAF for HLS + DASH. Cinewave = 2-rung version (1080p ≤ 6 Mbps, 720p ≤ 3 Mbps).
2. Store in object storage (S3-class), never on the app server.
3. Serve via CDN. Netflix: own Open Connect appliances inside ISPs. Prime: CloudFront.
   Hotstar / Aha / Sun NXT: AWS or Akamai, often through managed video services
   (AWS Elemental) or white-label OTT platforms.
4. Player: Shaka / hls.js / ExoPlayer + DRM (not needed for a private vault).

Their dominant cost is CDN egress, not encoding or storage. That is the cost we can avoid.

## Adopting it at minimum cost

Only missing piece: storage + CDN layer. Cheapest = object storage with free egress.
Encoding stays at home on NVENC, so no cloud compute needed.

| Service | Storage | Egress | 1 TB library, ~150 GB/month watched |
|---|---|---|---|
| Cloudflare R2 | $0.015/GB-month | free | ~$15/month |
| Backblaze B2 (+ Cloudflare, Bandwidth Alliance) | $6/TB-month | free to Cloudflare | ~$6/month |
| Bunny.net storage + CDN | $0.01/GB-month | ~$0.01/GB (Asia) | ~$12/month |

Code change is small:
- after `processItem` completes in `lib/package-pipeline.js`, upload the package folder
  to the bucket (S3-compatible API for R2/B2),
- `servePackageAsset` in `server.js` redirects to the bucket's custom domain instead of
  streaming from local disk (or master.m3u8 is rewritten with absolute URLs),
- Node app stays on the vault PC or moves to Oracle free tier.

This is a better home for the "cold storage" idea above than Telegram: designed for it,
no flood limits, no ToS risk, and segments can be served directly (no unpack step).

## Ads to cover the cost?

Two problems, the second is the bigger one.

- Money: display ads in India pay roughly $1-3 per 1000 page views. A family vault with a
  few dozen viewers earns cents; tens of thousands of monthly views are needed to cover
  $6-15. The site is IP / email gated, so public traffic is not possible today anyway.
- Legal: the library is ripped releases (e.g. the Friends BluRay x265 file in a package
  manifest). Ads on that = commercial public distribution of copyrighted films. Ad networks
  reject/ban such sites; in India this is criminal exposure under the Copyright Act 1957
  and the 2023 Cinematograph amendments. Not building that.

## Recommendation

Keep the vault at home. If off-site storage or less uplink strain is wanted, add R2 or B2
for packages. Split the few dollars a month among the people who use it. No ads.

## Open decisions (hosting)

- [ ] R2 vs B2 vs Bunny (R2 simplest with the existing Cloudflare account; B2 cheapest)
- [ ] Serve segments directly from bucket, or keep local cache + bucket as backup only
- [ ] Move Node app to Oracle free tier, or keep on vault PC

## R2 cost for the current library (measured 2026-09-02)

Library: `data/packages` = 292.3 GB, 278,649 files, 72 titles (avg ~4 GB per title).
Other data folders (thumbs, seek-previews, subtitles, metadata) are negligible.

| Item | Amount | R2 price | Monthly |
|---|---|---|---|
| Storage | 292 GB minus 10 GB free | $0.015/GB | ~$4.25 |
| Uploads (Class A) | 279k files, one-time | 1M free/month, then $4.50/M | $0 |
| Reads (Class B) | ~50k segment fetches per 150 GB watched | 10M free/month | $0 |
| Egress | unlimited | free | $0 |

Total ≈ $4.25/month (~Rs 360). Each new film adds ~6 cents/month, each TV episode ~1.5 cents.
Double the library ≈ $8.50/month.

Notes:
- R2 requires a payment method on the Cloudflare account to enable, even within the free 10 GB.
- Bucket can sit behind a subdomain of nikolatesla.co.in (zone already on Cloudflare).
- Backblaze B2 for the same data ≈ $1.75/month ($6/TB) with free egress via Cloudflare,
  but adds a second provider. R2 preferred for simplicity unless library grows a lot.
