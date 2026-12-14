# Submission pack — The Iron Council

Deadline: **17 Dec 2026, 6:00 am EST**. Submit early.

## Fields, in form order

| Field | What to paste |
| --- | --- |
| **Project name** | `Iron Council` |
| **Elevator pitch** | `Ten rounds. Six rivals. One throne. A game of trust, pacts and betrayal. Keep your word — or break it and take the crown. Engraved, printed, and playable in minutes.` (165 characters) |
| **About the project** | The whole of `about.md` |
| **Built with** | The 15 lines in `built-with.txt`, one tag at a time |
| **Try it out links** | `https://iron-council-c1th9z.freebuff.site` — see `links.md` before adding the repo |
| **Project media** | The nine images in `media/`, in the order in `media/README.md` |
| **Video demo link** | Upload `video/iron-council-demo.mp4` (2:18, 1080p, 43 MB) to YouTube as Unlisted or Public, then paste the link. Add `video/iron-council-demo.srt` as subtitles. See `video/README.md` |

## Before you press submit

- [ ] The live link opens in a private window, with no account.
- [ ] A fresh run starts, plays a turn and shows a result.
- [ ] The video is 2 to 3 minutes long (it is 2:18), and its link works in a private window.
- [ ] The first gallery image is `01-front-page.jpg`. The order tells the story.
- [ ] The repo link is left out until the code is pushed. See `links.md`.
- [ ] Every name, house and plate is original. No show art, logos or footage.
- [ ] The text does not claim live VexAI or VexAPI use. It says the opposite, clearly.
- [ ] You are added as the only team member.
- [ ] You pressed **Submit**, not just Save.

## One-minute path for a judge

1. Open the live link and press **Start a run**. The board opens on round 1.
2. Name **Aldric Stormborn**, choose **Marriage Pact**, read the exact numbers, seal.
3. Open **Dossier** on **Silas Quill**: at the first sitting, `Send Spies 33% likely. Then Betray 27%.` The odds move with the board; the video's later sitting shows `Betray 36%, then Send Spies 24%`.
4. On a later round, **Betray** an ally for the full betrayal effect.
5. Finish the run and read the result sheet, score by score.

## What was checked

- `npm run build` passes. `npm run verify:preview` passes all 12 motions and both random branches.
- A full run was played to the end: score **266**, standing **1 of 7**, "You take the throne".
- The recorded demo run finished at **305**, standing **1 of 7**, with **1 betrayal**. The video is 1920×1080, 30 fps, 2:18, 43 MB, −16.6 LUFS, true peak −1.5 dB, with the calm en-US-AndrewNeural voice at −12%.
- The cut is motion-first: animated title, map, rival cards, weights/score, verdict seal and end card; live site sections; no static slideshow sections. The motion is warm and smooth: no bounce, no rotation, no camera shake, soft fades and a warm grade.
- The screenshots in `media/` come from that live site at 3:2. Every image is a JPEG under 1 MB,
  well under the 5 MB limit.
