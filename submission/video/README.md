# Demo video

Three encodes of the same 2:18 cut (4141 frames). Both 4K files carry embedded
information: the title, description (with chapters), tags, 9 chapters and the English
captions are stored inside each MP4. YouTube does not read these embedded fields; it
keeps its own title, description, tags and captions fields separate. The embedded
information is for players and archives that read MP4 metadata.

| File | Where | Size | Picture | Sound | Use it for |
| --- | --- | --- | --- | --- | --- |
| **`iron-council-demo-4k-master.mp4`** | Workspace and [AnonDrop](https://anondrop.net/lci4cdvhg2z6mvxdgi5a) (above GitHub's 100 MB limit) | **303.6 MB** | 3840×2160, 30 fps, H.264 High@5.1, BT.709, video 17.3 Mbps | AAC-LC stereo 48 kHz (320 kbps target), −14.0 LUFS, true peak −3.0 dBFS | **Best master for YouTube / Vimeo. 4K with embedded info.** |
| `iron-council-demo-4k.mp4` | GitHub `main`, `submission/video/` | 77.8 MB | 3840×2160, 30 fps, H.264 High@5.1, BT.709, video 4.3 Mbps | AAC-LC stereo 48 kHz, −14.0 LUFS, true peak −3.0 dBFS | 4K copy to download from GitHub. Same 4K picture and embedded info; check that 2160p is offered. |
| `iron-council-demo.mp4` | GitHub `main`, `submission/video/` | 44.2 MB | 1920×1080, 30 fps, H.264 High, video 2.4 Mbps | AAC mono 48 kHz, −16.6 LUFS, true peak −1.5 dB | Compact local copy and repo fallback. No embedded captions. Do not upload this one for the final video. |

**Download the 4K master (4K with embedded info, 303.6 MB):**
https://anondrop.net/lci4cdvhg2z6mvxdgi5a

The AnonDrop page has one **Download** button. The direct download link is
`https://anondrop.net/lci4cdvhg2z6mvxdgi5a/iron-council-demo-4k-master.mp4?download=true`.

**Download the 4K copy from GitHub (77.8 MB):**
https://raw.githubusercontent.com/ashtonfang1/arioron-think-2026/main/submission/video/iron-council-demo-4k.mp4

The 303.6 MB master is above GitHub's 100 MB file limit, so it is not in git; it is
kept in the workspace at `submission/video/iron-council-demo-4k-master.mp4` and on
AnonDrop. The 77.8 MB copy in the repo is a second H.264 encode of the same 4K picture
with the same audio stream. Both are 4K and should make YouTube offer the 2160p stream;
confirm **2160p** in the player's quality menu after upload. Use the master when you
can: it has about four times the video bitrate.

**Subtitles file:** `iron-council-demo.srt`
**Poster:** `poster.jpg`

## Embedded in both 4K files

- **Title:** `The Iron Council — 2-minute demo (Arioron Think 2026)`
- **Description (also stored as comment):** the text below, including the 9 chapter
  timestamps. **Synopsis:** one line with the play link.
- **Tags (keywords, 17):** The Iron Council, Arioron Think 2026, game demo, browser
  game, single-player game, strategy game, court politics, alliances, betrayal, card
  game, indie game, React, TypeScript, Vite, Freebuff, 4K, hackathon.
- **Chapters (9, each 10 s or longer):** 0:00 Opening: title, front page and the realm
  map · 0:15 Six rivals · 0:28 Rival dossiers and the council board · 0:43 Marriage
  pact: the exact price · 0:58 The dossier: printed odds · 1:13 The weights and the
  score · 1:29 Betrayal · 1:43 The last seven sittings · 1:53 Crown kept: the result and
  closing.
- **Captions:** English subtitle track (`mov_text`), 19 cues, taken from
  `iron-council-demo.srt`, set as the default subtitle track.
- **Other tags:** artist `The Iron Council`, album `Arioron Think 2026`, genre
  `Game demo`, date `2026`, copyright `Original game, art and code. Arioron Think 2026.`

The picture and sound bitstreams were copied unchanged when the information was added.
The thumbnail is not embedded; it stays in `poster.jpg`.

**Description text (copy this):**
```
Ten rounds. Six rivals. One throne. A single-player game of power, alliances and betrayal, where every rival's odds are printed for you to read.

Play free in your browser (about five minutes, no sign-up): https://iron-council-c1th9z.freebuff.site
Source, screenshots and captions: https://github.com/ashtonfang1/arioron-think-2026

Built for Arioron Think 2026.

Chapters:
0:00 Opening: title, front page and the realm map
0:15 Six rivals
0:28 Rival dossiers and the council board
0:43 Marriage pact: the exact price
0:58 The dossier: printed odds
1:13 The weights and the score
1:29 Betrayal
1:43 The last seven sittings
1:53 Crown kept: the result and closing
```

## Why 4K

YouTube re-encodes every upload. The earlier 44.2 MB file is 1080p at about 2.4 Mbps, so
YouTube served a low-bitrate stream that looks soft in fullscreen and theatre mode. A
4K upload at 17.3 Mbps (master) or 4.3 Mbps (repo copy) should make YouTube offer the
2160p stream (VP9/AV1, four times the pixels of 1080p) and a cleaner 1080p stream for
screens that pick it. YouTube creates the 2160p version only after processing; confirm
**2160p** in the player's quality menu. **Upload a 4K file, not the 44.2 MB copy.**

- **2:18.03** (138.008 s), 4141 frames, 3840×2160, 30 fps, H.264 High@5.1, yuv420p,
  BT.709 limited range, fast start (`moov` at the front).
- **4K master:** 303.6 MB, video 17.3 Mbps (17.6 Mbps overall), AAC-LC stereo 48 kHz
  (320 kbps target), **−14.0 LUFS**, LRA 4.5 LU, true peak −3.0 dBFS. One lossy encode
  from the best sources, plus the embedded information above.
- **4K copy in the repo:** 77.8 MB, video 4.3 Mbps (4.5 Mbps overall). It is a second
  H.264 encode of the master (CRF 23, preset medium) with the master's audio stream
  copied unchanged and the same information embedded, made to fit under GitHub's
  100 MB file limit.
- **Picture sources:** motion sections are rendered at 4K from 2400×1350 frames. Live
  sections come from the 1280×720 screen recording of the run; they are upscaled cleanly
  with Lanczos and a mild luma sharpen, so they keep every detail the recording has.
  The progress bar and light sweep are drawn at 4K.
- **Voice:** **en-US-AndrewNeural** at −12% (a free Microsoft Edge neural voice).
  The SRT has the full narration (19 cues). On-screen text is part of the motion
  graphics and the live site's own interface.
- Original quiet score and sound effects, made for this cut. No outside samples.

## The cut

- **Motion-first. No static slideshow sections.**
  - Animated title: paper curtains slide apart with a smooth ease; the title rises;
    the seal eases in without a bounce; a warm light crosses the paper.
  - Live front page with a visible cursor and a slow zoom.
  - Animated realm map: six routes ease open to the houses, markers fade in, the
    compass turns slowly, and a light band crosses the plate.
  - Animated six-rival card wall: cards rise in a stagger with no tilt; every portrait
    zooms slowly; a soft highlight moves card to card with a warm border and glow (no
    hard border snap); a spotlight sweeps; a closing line lands.
  - Live council cards and the live board ("Hold the council").
  - Live marriage pact, dossier, betrayal, time-lapse and result from the same recorded run.
  - Animated almanac: the base weights fill (Send Spies 33%, Betray 27%, Forge Alliance 17%,
    Negotiate 13%, Seize Borders 10%, Show Mercy 0%), then the board shifts the odds:
    the top two rows: Send Spies 33 → 24 and Betray 27 → 36; the other four rows stay at
    base weights and dim. The score then prints line by line:
    Power 204 × 1.2 = +245, Trust 142 × 0.6 = +85, Betrayals 1 × −25 = −25,
    Bluffs 0 × −15 = 0, Total **305**.
  - Animated "Crown Kept" verdict seal: the ring eases in with no rotation or bounce,
    305 counts up, and the result sheet line appears.
  - Animated end card: seal, tagline, a typing URL, and a still play button (no pulse).
- A thin oxblood progress bar and a slow warm light sweep run over the whole cut.
  Each cut uses a 0.35 s paper fade; a warm grade lifts the paper and the live footage.
- The run in the video ends at **305**, standing **1 of 7**, with **1 betrayal**.

## Upload to YouTube

Both 4K files already hold the title, description, tags, chapters and captions inside the
MP4. YouTube does not use those embedded fields, so its own fields stay separate; the
steps below fill them if you want them set on YouTube. The thumbnail is `poster.jpg`,
not embedded.

1. Pick a 4K file: the **master** `iron-council-demo-4k-master.mp4` (303.6 MB, from
   AnonDrop or the workspace `submission/video/`) is best; the GitHub 4K copy
   `iron-council-demo-4k.mp4` (77.8 MB, raw link above) also works. Upload the file
   directly from a computer browser in YouTube Studio (`studio.youtube.com`). Do not
   send it through chat apps.
2. Choose **Unlisted** or **Public**. Title:
   `The Iron Council — 2-minute demo (Arioron Think 2026)`.
3. Description: use the description text above.
4. Subtitles: `iron-council-demo.srt` (YouTube: Subtitles → Add).
5. Wait until YouTube finishes processing the 4K version. Play the video, open the
   quality menu and choose **2160p**, then check fullscreen and theatre mode. If the
   menu stops at 1080p, the 2160p stream is still processing or the player fell back
   to Auto.
6. Paste the video link in the Devpost **Video demo link** field (replace the old link
   if you already pasted one).
7. Open the link in a private window to check that it plays and offers 2160p.

`poster.jpg` is the "Crown Kept · 305" verdict ring from the video (1:53.9). Use it as the
video thumbnail if YouTube asks.

The script and shot list are in `../video-script.md`.
