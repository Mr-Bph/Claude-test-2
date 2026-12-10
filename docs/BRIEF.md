# Team Connect Games: brief (working copy)

_Status: draft for review, 10 Dec 2026. Built from the original Team Streak request plus the answers
given at the Step 1 checkpoint. Anything marked **❓** still needs a decision._

## 1. What the site is

A private website (Cloudflare Pages, behind Cloudflare Access) used at the start of team meetings.
One person hosts and shares their screen; everyone else answers out loud or in chat.

The front end has two parts:

1. **Mini games**: quick, standalone games (Zoom Out, Emoji Decoder, Higher or Lower, Odd One Out,
   Draw It Back, Famous Features). Content must be challenging: answers shouldn't be obvious.
2. **Team Streak**: the headline experience, with animated caricatures of the team (below).

Priority order for the quality uplift: **front page and Team Streak first**, then the rest of the site.

## 2. Team Streak: the vision

### Flow

| # | Stage | What happens | Trigger |
|---|---|---|---|
| 1 | **Pick a length** | Host chooses **3 or 5 minutes**. | Click |
| 2 | **Meet the teammate** | A teammate is chosen at random (or picked). Intro: "Help **{name}** **{goal}**", how many correct answers are needed, and a preview of their scenario. | Click / auto |
| 3 | **Question** | A multiple-choice trivia question with a countdown. Pub-quiz level: accessible, but the wrong answers are believable. Beside it, the teammate stands **in their scenario**, loosely animated, waiting on the answer. | Auto |
| 4 | **Answer reveal** | Right or wrong is shown with a short fact. **Correct:** a short animation of the teammate **progressing in their activity**. **Wrong:** a reaction (see streak rule). | Host clicks the group's answer |
| 5 | **Repeat** | Next question, until the goal is reached or time runs out. | Auto |
| 6 | **Finale** | **Win:** a celebration where the teammate achieves the goal. **Not this time:** how far they got. | Auto |

### Streak rule (changed at Step 1)

- **Strict**: it's about whether the team succeeds or not. Get the required number of answers right
  **in a row** before time runs out.
- The current build is cumulative, with a +1 bonus for 3 in a row. That will be replaced.
- **Confirmed: the first wrong answer ends the game.** Each correct answer moves the teammate one
  step; one miss and the run is over.
- **❓ Target streak:** currently 6 (3 min) and 10 (5 min). Since one miss ends the game, I'd suggest a
  shorter run, e.g. **5 in a row (3 min)** and **8 in a row (5 min)**. To be tuned in Step 3.
- **❓ Keep the 50:50 lifeline?** (currently one per game).

### Questions

- Pub-trivia multiple choice: four options, one correct, believable distractors.
- Categories: geography, science, history, screen and music, sport, food, words and Australiana, tech,
  plus Christmas questions in Christmas mode.
- 20 seconds per question (adjustable). No repeats across sessions.

### The team and their scenarios

Characters are caricatures in the spirit of the Nintendo Mii look: simple, friendly, rounded, slightly
3D and toy-like, but original artwork. Likeness comes from a few strong traits. Reference: one webcam
screenshot, so likeness is best-effort, with the host reviewing drafts.

| Person | Key traits | Scenario | Goal / finale |
|---|---|---|---|
| **Sunila** | Dark hair in a bun, round light-framed glasses, white top with black trim | Her white, fluffy, poodle-like dog doing tricks and an agility course | The dog completes the course (Best in Show) |
| **Adam** | Backwards grey cap, dark moustache, black tee | Playing a golf hole: tee, fairway, hazards, green | Sinks a **birdie** |
| **Nino** | Short dark hair, clean-shaven, dark tee | A Telstra merch store, grabbing items | A trolley or armful overflowing with merch |
| **Karl** | Dark swept hair, moustache and stubble, thin glasses, beige jumper | A gin tasting / gin store, collecting different gins | Has tasted the full range |
| **Michelle** | Long curly brown hair, dark glasses | A HYROX-style circuit: runs plus stations (SkiErg, sleds, burpees, rowing, carries, lunges, wall balls) | Crosses the finish line |
| **Stirling** | Bald, long grey beard, over-ear headphones | A collectibles store: sneakers, vinyl, figures, cards… | The full array of collectibles |
| **Blake** | Ginger hair and beard, dark glasses | A marathon of screens: doom-scrolling, Netflix, the cinema, video games… | Screen-time legend |

- **❓ Nino:** a stylised Telstra nod (colours or a "T"), or generic merch? The real logo won't be copied.

### What each scene needs (to be fully defined in Step 3)

For every scenario: a **setting/background**, the **character** (and companion: Sunila's dog,
Adam's ball, Nino's trolley…), the **key action per step**, the **progression animation** on each correct
answer, the **transition** to the next question, and the **finale**.

## 3. Quality bar (from the Step 1 request)

- **Characters**:
  - Proportions: large rounded head (40–50% of height), small body, mitten hands, short legs.
  - Look: soft volume (gradients, highlight and shadow).
  - System: modular parts; each person is a config object.
- **Animation**:
  - Idle life always: breathing, random blinks, small head tilts.
  - Principles: easing, anticipation, squash and stretch, follow-through on hair and accessories,
    overlapping action, staggered timing.
  - Expressions per scene. Target 60fps; respect `prefers-reduced-motion`; works on mobile.
- **Site design**:
  - A distinctive, playful-but-polished identity: palette, typography and soft shapes echoing the
    characters.
  - Team Streak should feel like a stage or storybook, with smooth transitions and clear progress.
  - Responsive on desktop and mobile.

## 4. Constraints and decisions so far

- **Hosting:** Cloudflare Pages behind Cloudflare Access (private). Offline single-file use is no longer
  required, so the site can be split into several files and bundle animation libraries.
- **Names:** Sunila, Karl, Stirling (spellings confirmed).
- **Likeness:** best-effort from the one screenshot; the host reviews drafts and suggests changes.
- **Phases, each with a checkpoint:**
  1. Audit ✅
  2. Style sheet and hero character
  3. Rig and one full scene
  4. Remaining scenes
  5. Site polish

## 5. What exists today (for reference)

- **Team Streak:** a working game loop (setup, intro, timed questions, progress, win and lose screens).
  The characters are flat SVG busts with simple CSS bobbing. The scenes are coloured panels with emoji
  step tiles; there are no settings, companions or progression animations.
- **Content:** 152 trivia questions plus 18 Christmas questions; a harder Odd One Out (109 puzzles); six
  mini games; Christmas mode; host-answers window; no-repeat history.

## Decisions (10 Dec 2026)
- Streak target: **5 in a row (3 min), 8 in a row (5 min)**. First wrong answer or a time-out ends the run.
- 50:50 lifeline: **kept** (one per game). Skip: **one per game**. The old "streak boost" is gone (it doesn't fit a strict streak).
- Nino's scene: a **stylised nod to Telstra**: the team-supplied brand colours and a plain white "T", not the real logo.
- Blake and Stirling: **no headphones/headset**.
- Animation tech: **SVG + GSAP** (GSAP 3.14.2, inlined; the CSP stays inline-only).
- Each game spreads its stations across the full list of 10 (always ending on the goal).
- Code now lives in `src/` (characters, rig, scenes, site) and `./build.sh` builds `public/index.html`.

## Scene list
| Teammate | Setting | Key action per correct answer | Win | Fail | Status |
|---|---|---|---|---|---|
| Adam | Parkland par 5: tee, trees, fairway, bunker, pond, green | A shot per station (drive, lofted, iron, sand, carry, chip, putts), camera follows the ball, Adam walks after it | Putt drops, flag pops, a birdie flies out of the cup, confetti | Station-specific: trees, splash, stuck in sand, duff, lip-out | ✅ Built (Step 3) |
| Michelle | Indoor race hall: lights, crowd, LED boards, station mats and kit | A burst of that station's exercise (SkiErg, sled push/pull, burpee broad jumps, rowing, farmers carry…), then she runs on | Sprint through the tape, confetti, medal, crowd erupts | Out of gas mid-exercise: hands on knees, slumps | ✅ Built (Step 4) |
| Sunila | Outdoor dog-show ring: picket fence, bunting, marquees, agility kit, podium | Sunila cues, her (original) poodle does the trick: sit, shake, fetch, hurdle, roll over, tunnel, hoop, weave poles, grooming, bow | Bow on the podium, Best in Show rosette, trophy, confetti | Knocks the bar, refuses the tunnel/hoop, ignores the ball, or chases a butterfly | ✅ Built (Step 4) |
| Nino | Pop-up merch store in the team-supplied Telstra palette (navy #1a2e61, deep navy #131a35, blue #0d54ff, coral #f96449, orange #f44e1a), a plain white "T" (not the real logo) | Grabs the item off its stand and tosses it into his trolley (the cap goes on his head and stays), pushes on | Checkout: register rings "PAID", long receipt, confetti, overflowing trolley | Toss bounces off the trolley and rolls away; at checkout the card is declined | ✅ Built (Step 4) |
| Karl | Craft distillery cellar door: copper pot stills, barrels, a dim back bar, hanging bulbs; a tasting barrel, bottle and copa glass per gin (generic labels) | Picks up the glass, swirls, sniffs, sips, savours; a mini bottle hops into the tasting crate he carries | Rare reserve: glass dome lifts under a spotlight, golden tasting, crate complete, confetti | Too strong (cough, watery eyes), sneeze, too sour, locked cabinet, or the glass slips and smashes; time out = SOLD OUT | ✅ Built (Step 4) |
| Stirling | Collectors' fair in an old warehouse: arched windows, festoon lights, striped market stalls and crowd silhouettes; one stall per find (original generic items) | Inspects it with a magnifier (one huge magnified eye), "Mint!", and the find hops onto a wobbly tower he balances on one hand | Holy grail: glass case lifts off a golden mint-in-box robot under a spotlight, it crowns the tower, confetti | The tower topples, or the magnifier reveals a FAKE; outbid at the holy grail; time out = SOLD | ✅ Built (Step 4) |
| Blake | Night-time media den: city-skyline windows, shelves, lamp; a TV, cinema screen, games setup, desk monitor, triple monitors and projector screen, plus pop-out zoom panels for phone, watch, handheld and VR (all generic screens) | Settles in (sits on the couch or cinema seat, picks up the device or puts on the headset), the screen plays its own animation and lights his face, "+Nh" screen time pops | Movie marathon: film plays, THE END, popcorn goes up with the confetti, "Screen-time legend!" | Battery dies, dozes off ("Still watching?"), GAME OVER, monitors crash, power cut; time out = buffering | ✅ Built (Step 4) |
| Anyone else | Stepping-stone path in their colours (fallback) | Hop to the next stone | Cheer + confetti | Slump | Fallback |
