# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Rocket League players learning aerial car control with Jon Losfeld's DAR method (directional air roll held the whole time, inputs timed to each revolution). They range from players who have never held air roll to players working on flip resets and air dribbles. The primary scene: on PC, controller in hand, Rocket League freeplay or a workshop map on the main screen, Axis on a second screen beside it. Secondary scene: before or between sessions, studying a step on a laptop.

## Product Purpose
One place to learn the method in order. It shows where you are in Losfeld's training plan, runs today's session (a short warm-up, then the current step), and teaches each step the same way: what to press on which beat, a model demo, a try in the browser model with your own controller, the drill to run in game, and what a physics model found when it checked the claim. Success is a learner who knows what to practise today, can run the session without leaving the game to read, and moves steps from learning to consistent.

## Positioning
Every input is timed to the air-roll revolution, the way Losfeld teaches it, and every claim is checked in a game-scale flight and world model built from the RLBot wiki and RocketSim, labelled agrees, partly, disagrees or model finding. A video course can't show you your own stick against the beat, and a generic trainer doesn't follow Losfeld's order.

## Operating Context
- Losfeld's training plan: Phase 1 freeplay exercises (Ex 1 tornado to reverse tornado, Ex 2 up/down, Ex 3 clocks and double clocks, Ex 4 lock and clock, Ex 5 calibrate (optional), Ex 6 half reverse clocks, Ex 7 combos as feedback loops); Phase 2 a rings map (Lethamyr's Neon Heights Rings); Phase 3 skills that build on it (wall to air dribble, flip reset, ground to air dribble) and a separate speed flip kickoff track.
- Every session: about 10 minutes of freeplay exercises, then the current step. 30 minutes a day beats one long weekend.
- Stages per skill: learning, consistent (8 of 10 in freeplay), in matches.
- The learner's hands are on the controller while the game has focus; the second screen is read at a glance.
- Settings that change what the learner sees: air roll direction (guides are written for left; right mirrors left and right), button bindings, camera settings.

## Capabilities and Constraints
- Static site in `dist/`, no build step, no server; works offline. Tests in `tests/` (node) and `tests/pad.py`.
- Flight model at 120 Hz (RLBot wiki air control), world model (floor, walls, ball; RocketSim dodges, car-ball touch, wheel contact and flip reset rule).
- Existing pieces to keep working: the lesson demos and checks (dist/patterns.js), Try it with gamepad, touch or keyboard (Gamepad API), Freeplay with starts, the fast aerial and orbit drills, camera settings, the RocketSim reset comparison, clip review with a pad log.
- Progress has to live in the browser (local storage, with export and import); the app can't read anyone's notes.
- Undecided: whether progress syncs anywhere; whether the in-game rep count is entered by hand or detected.

## Brand Commitments
- Name: Axis. Built on Losfeld's method; it credits him and does not present itself as his product.
- Plain words, short sentences. Model findings are labelled as model findings; estimates are called estimates.

## Evidence on Hand
- 46 cards in 8 groups (dist/skills.js) and 42 model checks (dist/patterns.js): 15 agree, 8 partly, 3 disagree, 16 model findings.
- RocketSim 2.2.1 reset runs (dist/cases.js).
- No testimonials, users, or ratings exist. Never invent any.

## Product Principles
1. The path decides what's next; the learner shouldn't have to browse to find it.
2. Glanceable from across a desk: one step, its inputs on the beat, and the count.
3. Show, then let them try: every lesson has a demo and a way to do it with their own controller.
4. Honest about the model: every claim carries its verdict and the model's limits.
5. Built for anyone: settings and terms are explained on first use, and nothing assumes one player's setup.

## Accessibility & Inclusion
Readable at arm's length on a second monitor. Color never carries meaning alone (verdicts and stick positions also use labels or shape). Respects reduced motion for interface motion; the flight demos are content and stay.
