## Inspiration

The model was the printed rulebook: a plate, a caption, a table of numbers, and no paragraph telling you how to feel. The brief asked for power, alliances and betrayal. The easy answer was a chatbot lord who talks. I wanted the opposite: a court you can read.

I wanted the moment when you realise a rival's smile is a calculation. In a single-player game that usually dies, because the opponent is a black box. So I made the box glass.

## What it is

**The Iron Council** is a court-politics game for one player. Six rivals sit at the table. You get ten sittings and one motion each: forge an alliance, marry into a house, raise taxes, send spies, declare war — or betray. Four meters run the realm (treasury, legions, faith, renown). Each rival keeps one private number: trust in you, from −100 to 100. Pacts last 2 to 4 rounds. Your word is the only currency that compounds.

At the end, the highest council score takes the chair:

$$ \text{score} = 1.2\sum\text{meters} + 0.6\sum\max(0,\text{trust}) - 25(\text{betrayals}) - 15(\text{caught bluffs}) $$

Only positive trust pays. Every broken promise is printed on the result sheet.

## How the rivals think

The rivals are not a language model. Each has one of six tempers — charming, warmonger, greedy, pious, schemer, honorable — and a table of weights over the twelve motions. The weights move with the state: a thin treasury pushes taxes, a pact adds honour and betrayal, hostility pushes war, and your weakness invites border raids. One weighted draw per rival per round.

The game shows you the math. At the first sitting, a dossier prints “Send Spies 33% likely” and “Then Betray (27%).” The odds move with the board. Before you seal a turn, the preview gives the exact effect of the motion; upkeep is listed separately. For a risky move it shows both branches and their chances. The preview and the resolver are checked against each other: `npm run verify:preview` runs the real resolver for all twelve motions, and both branches of every random motion. If one number disagrees, the check fails.

Design rule: an opponent may keep secrets. The interface may not.

## How I built it

React 18, TypeScript and Vite, with plain CSS and no backend. A live run, the edited council and the last twenty results save in `localStorage`, so a refresh never loses a turn. Fonts are self-hosted (Playfair Display and Spectral), and there are no third-party requests.

The art is one set: seven engraved plates (chamber, map, pact, quill, table, dagger, crown) and six portraits, made with an image model and then cropped, toned and typeset in a single ink-on-cream palette. No stock art, no show material, no borrowed names.

I built it with Freebuff, an AI coding agent, as a pair programmer. I set the brief and made the calls; the agent wrote the code, and we checked each change in a real browser. Two bugs we caught in review: a Unicode minus sign that Playfair Display does not have, so the trust table fell back to a serif; and a Codex line that promised trust for Show Mercy even when no rival was named. Both are fixed.

## Challenges

**Fair randomness in a game about trust.** Dice that decide a betrayal feel like theft, so the branch and the chance show before the seal.

**Balancing a promise.** A pact had to be worth wanting, and breaking one had to pay now and hurt later. A betrayal under a pact costs 45 trust instead of 28, and every betrayal costs 25 score points. The score sheet prints the 25; the rival card shows the trust.

**A print look on a screen.** Halftones, wax seals, hairline rules and Roman numerals in CSS, with two fonts and one paper tone. No glass, no glow, no dark border.

**Twelve motions on a phone.** The board groups them into three printed columns, and every choice previews on tap before you seal. At 390 px a full turn still fits one thumb.


## What I learned

- Explainability is a game mechanic. Showing the weights made the rivals feel smarter, not simpler.
- Positive trust only is a good rule. It makes kindness an investment instead of a shield.
- Short pages win. I cut most of the explanation and let the plates carry the idea.

## Theme and impact

The theme is power, alliances, betrayal and the fight for the throne. This game is only those four things. There is no map to paint: the map is other people's memory of what you promised.

It runs in a browser in about five minutes, with no sign-up and no install. The council editor lets anyone build a court — new names, new tempers, 2 to 8 rivals, 4 to 20 rounds — then play it or share it as a small JSON file.

## What's next

- A council exchange: play a friend's court from a small JSON file.
- Optional VexAI narration of the blotters and bluffs, from the same state, without touching the numbers.

## Try it

Play: https://iron-council-c1th9z.freebuff.site

1. Press **Start a run**.
2. Name **Aldric Stormborn** and pick **Marriage Pact**. Read the exact numbers, then seal.
3. Open **Dossier** on **Silas Quill** and see his likely next move — with the odds.
4. Betray an ally in a later round and watch the result sheet price it.

I did not use VexAI or VexAPI in this build, and I do not claim to. The court is deterministic, explainable and fully testable — that is the point of it.
