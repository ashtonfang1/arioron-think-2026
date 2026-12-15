# Demo video

Two encodes of the same 2:18 cut (4141 frames):

| File | Size | Picture | Sound | Use it for |
| --- | --- | --- | --- | --- |
| **`iron-council-demo-4k.mp4`** | **303.6 MB** | 3840×2160, 30 fps, H.264 High@5.1, BT.709, video 17.3 Mbps | AAC-LC stereo 48 kHz, 320 kbps, −14.0 LUFS, true peak −3.0 dBFS | **YouTube / Vimeo upload. This is the master.** |
| `iron-council-demo.mp4` | 43 MB | 1920×1080, 30 fps, H.264 High, video 2.4 Mbps | AAC mono 48 kHz, −16.6 LUFS, true peak −1.5 dB | Compact local copy and repo fallback |

**Download the 4K master:**
https://github.com/ashtonfang1/arioron-think-2026/releases/download/demo-4k-master/iron-council-demo-4k.mp4

The master is 304 MB, above GitHub's 100 MB file limit, so it lives in
[GitHub Releases](https://github.com/ashtonfang1/arioron-think-2026/releases/tag/demo-4k-master)
(tag `demo-4k-master`). A copy is also in `submission/video/` in the workspace.

**Subtitles:** `iron-council-demo.srt`
**Poster:** `poster.jpg`

## Why 4K

YouTube re-encodes every upload. The earlier 43 MB file is 1080p at about 2.4 Mbps, so
YouTube served a low-bitrate stream that looks soft in fullscreen and theatre mode. The
4K master gives YouTube a 2160p upload at 17.3 Mbps: it gets the 2160p stream (VP9/AV1,
four times the pixels of 1080p) and a cleaner 1080p stream for screens that pick it.
**Upload the 4K master, not the 43 MB copy.**

- **2:18.03** (138.008 s), 4141 frames, 3840×2160, 30 fps, H.264 High@5.1, yuv420p,
  BT.709 limited range, 17.3 Mbps video. One lossy encode from the best sources, with
  `moov` at the front (fast start).
- **Picture sources:** motion sections are rendered at 4K from 2400×1350 frames. Live
  sections come from the 1280×720 screen recording of the run; they are upscaled cleanly
  with Lanczos and a mild luma sharpen, so they keep every detail the recording has.
  The progress bar and light sweep are drawn at 4K.
- **Sound:** AAC-LC stereo 48 kHz (320 kbps target), **−14.0 LUFS**, LRA 4.5 LU, true
  peak −3.0 dBFS (YouTube's playback target is −14 LUFS).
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

1. Download the **4K master** (`iron-council-demo-4k.mp4`, 303.6 MB) from the release
   link above. Upload the file directly from a computer browser in YouTube Studio
   (`studio.youtube.com`). Do not send it through chat apps.
2. Choose **Unlisted** or **Public**. Title:
   `The Iron Council — 2-minute demo (Arioron Think 2026)`.
3. Description (copy this):
   ```
   Ten rounds. Six rivals. One throne. A single-player game of power, alliances and betrayal, where every rival's odds are printed for you to read.

   Play free in your browser (about five minutes, no sign-up): https://iron-council-c1th9z.freebuff.site
   Source, screenshots and captions: https://github.com/ashtonfang1/arioron-think-2026

   Built for Arioron Think 2026.
   ```
4. Upload `iron-council-demo.srt` as subtitles (YouTube: Subtitles → Add).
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
