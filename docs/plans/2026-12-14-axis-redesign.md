# Axis redesign: one place to learn the method

Personal project, not SixFifty. Your answers: **guided path**, **second screen while you play**, **for anyone learning Losfeld**. Product record: [PRODUCT.md](../../PRODUCT.md).

**The one question:** pick the visual direction on the decision page. Picking one is the go-ahead for this plan.

## What's wrong today
- **Four separate pages, no spine.** Lab (five modes), Skills (46 cards in 8 groups), Resets, Clips. Nothing says what to practise today or what's next.
- **The library is a long scroll.** Teaching cards and model checks sit side by side as equals. "Clock drifting left? Start at up-right" gets the same weight as "Clock".
- **Your training plan isn't in it.** Losfeld's order (foundations, Phase 1 exercises, rings, skills), the warm-up every session and the 8-of-10 bar for consistent exist only in your notes.
- **Nothing reads at a glance.** Inputs are small chips in prose. From a second screen, mid-rep, you can't read what to press on which beat.
- **The look is the default.** Near-black, one mint accent, pill chips and rounded cards everywhere: the gamer dashboard any generator ships.

## The new structure
One app, one page, five views. The top bar shows **Today**, **Path** and **Lab**, plus a settings button.

1. **Today** (home). Today's session, written up: a 10-minute warm-up from the Phase 1 exercises you've reached (about 2 minutes each, rotating), then your current step, then the optional track (dodges and kickoffs). It also shows your stage on each item and one big **Start session**.
2. **Session** (the second-screen view). Full screen, big type, one item at a time:
   - the item's name;
   - its inputs on the beat: one revolution as four beats, with the stick drawn per beat;
   - a small looping demo, a countdown and what's next.
   Between items it asks one question, "how many of 10 landed?", answered with one click or a number key. Finished items are struck through and stay on the board.
3. **Path**. Every step on one screen, grouped by Losfeld's phases, with your position marked and each step's stage (learning, consistent at 8 of 10, in matches). No long scroll.
4. **Lesson**. One per step, always in the same order:
   - Goal: one sentence.
   - Inputs on the beat: drawn from the same pattern code that flies the demo.
   - Watch: the model demo.
   - Try it: the browser model with your controller, scored.
   - In game: the drill, the map or pack, and the 8-of-10 target.
   - Why it works: the Losfeld claim and the model's verdict. Today's side checks (drift fixes, oval clock, brake tap) fold in here.
   - Previous and next along the path.
5. **Lab**. The tools, reached from the top bar and linked from lessons where they help: Freeplay with its starts, the fast aerial and orbit drills, the reset comparison, clip review and camera settings.

**First run** (for anyone): air roll left or right (right mirrors every chart), your bindings, camera, then where to start: new to air roll, or pick your step. Progress lives in the browser, with export and import.

## The path (46 cards become 15 lessons)
| Phase | Lesson | Cards it absorbs |
|---|---|---|
| Start here | The revolution and beat 1 | beat-1, roll-a-lot, roll-a-little |
| 1 Exercises | Ex 1 Tornado to reverse tornado | tornado, reverse-tornado, exercise-1 |
| | Ex 2 Up/down (2a tap, 2b half, 2c whole) | up-down |
| | Ex 3 Clocks, then double clocks | clock, clock-up-right, oval-clock, double-clock |
| | Ex 4 Lock and clock | turn-left, turn-right, hold-one, air-navigation |
| | Ex 5 Calibrate at 25–50% (optional) | uses the speed setting |
| | Ex 6 Half reverse clocks | the four half-clock cards, reverse-clock |
| | Ex 7 Combos as feedback loops | left-right, speed-up, slow-down |
| 2 Rings | Rings map: six checkpoints from your plan | rings |
| 3 Skills | Wall to air dribble | wall-exit, wall-touch, wall-air, air-dribble, brake-tap, from-below |
| | Flip reset | flip-reset, reset-rule, reset-boost, reset-whip |
| | Ground to air dribble | ground-air |
| Track (any time) | Dodges | front, side, back and diagonal flips, flip-window, lb-second-jump, stall |
| | Half flip and speed flip kickoff | half-flip, speed-flip |
| | Driving | ground-speed, ground-turning |

## Steps (three stacked PRs on #7)
1. **#8, shell, path and lessons.**
   - The new world, the top bar and first-run settings.
   - Curriculum data in a new `dist/path.js`, and the Path and Lesson views in a new `dist/app.js`.
   - A new `dist/style.css`.
   - The beat chart, drawn from `dist/patterns.js`.
   - `skills.html` redirects to the matching lesson.
2. **#9, Today and the session.** The Today board, the session view, the "of 10" prompt, stages and progress in local storage, export and import.
3. **#10, Lab in the same shell.** Freeplay, drills, resets and clips move into the Lab view. `index.html`, `reset.html` and `review.html` keep working links.

Each PR ships with tests for the new logic, a desktop and side-monitor screenshot pass, and the design tool's detector run.

## Stays untouched
- The physics: `model.js`, `world.js`, `car.js`, `arena.js`.
- Every check, verdict and its text in `patterns.js`.
- The existing tests.
- Your camera defaults and controls.
- Your vault notes (read-only).

## Open, decided while building
- **Counting reps hands-free.** Browsers may not pass the controller to a page that isn't focused. If not, one click per block.
- **Ex 2a–2c and Ex 5 demos.** These need new patterns: 2a, 2b and 2c are variants of up/down; Ex 5 plays at your practice speed.

## What was built (PRs #8–#10)
Direction picked on the decision page: **The Method Book** (Schirmer-yellow cover, page white, engraving black, metronome red for "now", Barlow Condensed).

| PR | Branch | What it adds |
|---|---|---|
| #8 | `redesign-shell` | Today, Path and Lesson views in one page; first-run setup; right air roll mirrors scores and words; the input score; old Skills links redirect to lessons; the old Lab moves to `lab.html` |
| #9 | `redesign-session` | The session view for a second screen: timer, auto-advancing warm-up with a tone, number keys log reps, the summary offers "consistent, move on"; progress download and load |
| #10 | `redesign-lab` | Lab, Resets and Clips pages share the top bar and the paper-and-ink look; flight plates stay dark |

- **The score** is drawn from the demo's own frames, so it can't drift from what the model flies. Air roll patterns count in revolutions (one bar each, beat 1 = hood facing you); dodges, dribbles and resets count in seconds.
- **Changes in the plan:**
  - Today is in #8, not #9, so the shell has a home from the start.
  - Calibrate (exercise 5) got its own demo, with Losfeld's "skip it" in the goal.
  - Exercise 2 has three new demos (tap, half, whole). They are flown vertically with boost held for half of each revolution, so they stay in the room.
- **Session plan:** a 10-minute warm-up, then 15 minutes on the current step, then 5 minutes on the side track. Past phase 1, five of the six required exercises rotate through the warm-up each day.
- **Consistent:** three blocks in a row at 8 of 10 or better.
- **Card text:** four cards that said "from your note" now say "a common tip", because the app is for anyone.
- **Not done:**
  - No "Try it with your controller" inside a lesson; the Lab still has it.
  - Reps aren't counted hands-free.
  - The font's full license text isn't bundled yet; `dist/fonts/README.md` links to it.
