# The Iron Council

**Keep your word. Or keep the throne.**

A single-player court-politics game of power, alliances and betrayal. Ten sittings. Six rivals. One chair. Each rival's likely moves are printed as odds you can read before you choose.

Built for [Arioron Think 2026](https://arioron-think-2026.devpost.com/).

**[Play free in your browser →](https://iron-council-c1th9z.freebuff.site)** · About five minutes · No sign-up · Works on phone and desktop

![The Iron Council front page](submission/media/01-front-page.jpg)

## What it is

You sit on a council of seven. Over ten sittings you choose one of twelve motions a round: forge an alliance, seize the Borderlands, raise taxes, hold a great feast, fortify the castles, send spies, marry into a house, declare war, negotiate, betray, honor a pact, or show mercy. Four meters run the realm: treasury, legions, faith and renown. Each rival keeps one private number — trust in you, from −100 to 100.

At the end, the highest council score takes the chair:

$$ \text{score} = 1.2\sum\text{meters} + 0.6\sum\max(0,\text{trust}) - 25(\text{betrayals}) - 15(\text{caught bluffs}) $$

Only positive trust pays. Every broken promise is printed on the result sheet.

## Why it is different

- **The rivals are not a language model.** Each of the six rivals has one of six tempers and a table of weights over twelve motions. The weights move with the state. The dossier prints the exact odds: at the first sitting, Silas Quill reads "Send Spies 33% likely", then "Then Betray (27%)."
- **The numbers are checked.** Before you seal a turn, the preview shows the exact effect. `npm run verify:preview` runs the real resolver for all twelve motions and both branches of every random motion.
- **No backend, no account.** A live run, your edited council and the last twenty results stay in `localStorage`. Fonts are self-hosted and the app makes no third-party requests.
- **A printed look.** Halftone paper, wax seals, hairline rules, and original engraved plates and portraits in one cream-and-ink palette.
- **An editable court.** Rename the rivals, change their tempers, pick 2 to 8 rivals and 4 to 20 rounds, then share the court as a small JSON file.

## Screenshots

| | |
| --- | --- |
| ![The six rivals](submission/media/02-the-rivals.jpg) | ![A turn before the seal](submission/media/04-numbers-first.jpg) |
| ![Silas Quill's dossier](submission/media/05-the-dossier.jpg) | ![A finished run](submission/media/09-the-reckoning.jpg) |

More in [`submission/media/`](submission/media/).

## Demo video

Two 4K encodes of the same 2:18 cut. The title, description, tags, chapters and English captions are embedded inside both 4K files. YouTube does not read these embedded fields; it keeps its own fields separate.

- **4K master** — [download from AnonDrop](https://anondrop.net/lci4cdvhg2z6mvxdgi5a) (303.6 MB; `iron-council-demo-4k-master.mp4` in the workspace). 3840×2160, 30 fps, H.264 High@5.1, BT.709, video 17.3 Mbps, AAC stereo, −14.0 LUFS. Highest quality. It is above GitHub's 100 MB file limit, so it is kept outside git.
- **4K copy in this repo** — [`submission/video/iron-council-demo-4k.mp4`](submission/video/iron-council-demo-4k.mp4) (77.8 MB, 4.3 Mbps video, same audio). Upload either 4K file and check that the player's quality menu offers 2160p.

A recorded run ends at 305 points, standing 1 of 7, with 1 betrayal. The repo also keeps a compact 1080p copy: [`submission/video/iron-council-demo.mp4`](submission/video/iron-council-demo.mp4) (2:18, 1920×1080, 44.2 MB; no embedded captions). Subtitles file: [`iron-council-demo.srt`](submission/video/iron-council-demo.srt). The cut, voice, soundtrack and YouTube upload notes are in [`submission/video/README.md`](submission/video/README.md).

## Run it locally

Requires Node 18 or newer.

```bash
npm install
npm run dev              # local dev server
npm run build            # type-check and build to dist/
npm run preview          # serve the production build
npm run verify:preview   # check every preview against the real resolver
```

## Built with

React 18, TypeScript and Vite, with plain CSS and no backend. Playfair Display and Spectral are self-hosted. The plates and portraits were made with an image model, then cropped, toned and typeset. The game and submission pack were built with Freebuff as an AI pair programmer. The demo video has an original score and sound effects, and a synthetic voice (en-US-AndrewNeural).

No VexAI or VexAPI is used in this build. The court is deterministic, explainable and fully testable.

## Repository

- `src/` — game engine, pages and components
- `public/` — portraits and plates
- `submission/` — Devpost fields, project story, screenshots, video and captions
- [`submission/README.md`](submission/README.md) — what goes in each submission field

All names, houses, art and code are original.
