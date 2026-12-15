# Submission pack — The Iron Council

Deadline: **17 Dec 2026, 6:00 am EST**. Submit early.

You are on the **Project details** step (step 3 of 4). Every field is ready to paste
except the video link: Devpost wants a YouTube or Vimeo URL, and that upload needs
your account. After this page, press **Save & continue**, answer any questions in
step 4 (Additional details), then press **Submit**.

## Fields, in form order

| Field | What to paste |
| --- | --- |
| **Project name** (step 2) | `Iron Council` |
| **Elevator pitch** (step 2) | `Ten rounds. Six rivals. One throne. A game of trust, pacts and betrayal. Keep your word — or break it and take the crown. Engraved, printed, and playable in minutes.` (165 characters) |
| **Project story → About the project** | The whole of `about.md` |
| **Built with** | The 15 lines in `built-with.txt`, one tag at a time |
| **Try it out links** | Both links in `links.md`: the live demo, then the GitHub repo |
| **Project media → Image gallery** | One download: `iron-council-gallery.zip` (nine JPGs, 3.2 MB). Steps and upload order: `media/README.md`. `01-front-page.jpg` goes first (thumbnail) |
| **Video demo link** | Upload a **4K** file to YouTube as Unlisted or Public. Both 4K files already carry the title, description, tags, 9 chapters and English captions inside the MP4; YouTube does not read these embedded fields, so its own fields stay separate. **Best:** [4K master on AnonDrop](https://anondrop.net/lci4cdvhg2z6mvxdgi5a) (303.6 MB; also in `submission/video/iron-council-demo-4k-master.mp4`). **GitHub 4K copy:** `video/iron-council-demo-4k.mp4` (77.8 MB). After upload, wait for processing, confirm **2160p** is offered, then paste the YouTube link. Do not upload the 44.2 MB 1080p copy. Details: `video/README.md` |

## Before you press submit

- [ ] The live link opens in a private window, with no account.
- [ ] A fresh run starts, plays a turn and shows a result.
- [ ] The video is 2 to 3 minutes long (it is 2:18), the YouTube quality menu offers **2160p**, it looks sharp in fullscreen and theatre mode, and the link works in a private window.
- [ ] The first gallery image is `01-front-page.jpg`. The order tells the story.
- [ ] Both **Try it out** links open in a private window: the live demo and the GitHub repo.
- [ ] Every name, house and plate is original. No show art, logos or footage.
- [ ] The text does not claim live VexAI or VexAPI use. It says the opposite, clearly.
- [ ] Step 1 (Manage team) lists you as the only member.
- [ ] You pressed **Submit**, not just Save.

## One-minute path for a judge

1. Open the live link and press **Start a run**. The board opens on round 1.
2. Name **Aldric Stormborn**, choose **Marriage Pact**, read the exact numbers, seal.
3. Open **Dossier** on **Silas Quill**: at the first sitting it reads `Send Spies 33% likely` and `Then Betray (27%).` The odds move with the board; the video's later sitting shows `Betray 36% likely`, then `Send Spies (24%)`.
4. On a later round, **Betray** an ally for the full betrayal effect.
5. Finish the run and read the result sheet, score by score.

## What was checked

- The live site, the GitHub repo, both raw video links, the AnonDrop master page and its direct download link returned HTTP 200 on 15 Dec 2026. The master downloaded from AnonDrop was byte-identical to the local file. The code, docs and both GitHub video copies are on `main`. The 4K master stays out of git because it is above GitHub's 100 MB file limit; it is in the workspace and on AnonDrop.
- `npm run build` passes. `npm run verify:preview` passes all 12 motions and both random branches.
- A full run was played to the end: score **266**, standing **1 of 7**, "You take the throne".
- The recorded demo run finished at **305**, standing **1 of 7**, with **1 betrayal**. The 4K master with embedded info (`video/iron-council-demo-4k-master.mp4`) is 3840×2160, 30 fps, 2:18.03 (4141 frames), H.264 High@5.1, BT.709, video 17.3 Mbps, 303.6 MB, AAC-LC stereo 48 kHz, −14.0 LUFS, true peak −3.0 dBFS. The 4K copy on GitHub (`video/iron-council-demo-4k.mp4`) is 77.8 MB, video 4.3 Mbps, with the same audio stream, loudness and embedded info. Both carry the title, description with 9 chapter timestamps, 17 tags, 9 chapters and an English subtitle track (19 cues) embedded in the MP4; their picture and sound bitstreams match the files before that information was added. Both decode with no errors and stay within 0.07 s of the 1080p cut. The compact 1080p copy is 2:18, 44.2 MB, −16.6 LUFS, true peak −1.5 dB, with no embedded captions. The voice is the calm en-US-AndrewNeural at −12%.
- The cut is motion-first: animated title, map, rival cards, weights/score, verdict seal and end card; live site sections; no static slideshow sections. The motion is warm and smooth: no bounce, no rotation, no camera shake, soft fades and a warm grade.
- The screenshots in `media/` come from that live site at 3:2. Every image is a JPEG under 1 MB,
  well under the 5 MB limit.
