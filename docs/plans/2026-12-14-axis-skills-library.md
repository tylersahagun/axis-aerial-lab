# Axis Aerial Lab: skills library and a car that looks like a car

Personal project. Repo: [tylersahagun/axis-aerial-lab](https://github.com/tylersahagun/axis-aerial-lab). Builds on [axis-aerial-lab#1](https://github.com/tylersahagun/axis-aerial-lab/pull/1) (camera, speed, hitbox, arena).

## What this adds

Your vault already holds the theory: [[The Losfeld Method]], [[Aerial control]], [[Tornado spin]], [[Wall to air dribble]], [[Ground to air dribble]], [[Flip reset]], [[Training plan]]. The trainer won't copy that. It adds the piece the notes can't give you: **watch each input pattern fly in the model, at any speed, with the stick and buttons shown, and see what it did** (heading change, speed, height).

## Steps

1. **Car body.** Replace the stacked boxes with an original low-poly car built by hand. It gets a wedge nose, a sloped windshield, a cabin with side windows, a rear deck and wheel arches, and it stays fitted to the exact Octane hitbox. Files: `dist/car.js`, `tests/car.cjs`.
2. **Revolution meter.** A live dial in every view showing where you are in the roll, with beat 1 (hood facing you) marked. It uses the 0 / 25 / 50 / 75% marks from your notes. Files: `dist/render.js`, `dist/main.js`.
3. **Check Losfeld's claims in the model** before teaching them. Each one is run and measured, and the results go in a table on the Skills page (agrees / partly / disagrees):
   - Tornado (LB + far right) goes straight and gains height. Reverse tornado (far left) goes straight, belly up.
   - One held input doesn't keep turning you.
   - A clock or double clock goes straight.
   - The first input for a left turn is down-right; for a right turn, up-right.
   - Half reverse clock: slow turns, fast changes the nose angle. A full reverse clock is a hard turn or U-turn.

   Files: `dist/patterns.js` (new), `tests/skills.cjs` (new).
4. **Skills page** (`dist/skills.html`, `dist/skills.js`, new). One card per skill: the cue from your notes, the exact inputs on a timeline, a Chase-view demo, what the model measured, and the Xbox drill.

   | Group | Skills | Demo |
   |---|---|---|
   | Car positions | nose up / level / down, belly up, wheels toward a target, the four beats of a revolution | live |
   | Air roll basics | tornado, reverse tornado, exercise 1 | live |
   | Going straight | clock, double clock, up/down fast, left/right, reverse double clock | live |
   | Turning | left, right, lock and clock, catch the clock, refresh, half and full reverse clock | live |
   | Speed | speed up (boost when the nose lines up), slow down (feather, 180° reverse clock), hold speed | live |
   | Roll amount | a lot (continuous DAR for flying, dribbles, rings) vs a little (LB taps to set the roof before a touch) | live |
   | Navigation | fly to a point; a short rings course in the arena, with notes for Neon Heights (PC-only) | live |
   | Off the wall, air dribble | inputs and setup from your notes | text now; demo needs wall and ball physics |
   | Flip reset | left-down on the last revolution | links to the existing Resets page |

   `dist/index.html` gets a Skills link. `README.md` is updated.
5. Run all tests and check every demo in the browser pane.
6. Push branch `skills-library`, stacked on #1, and open PR #2. You merge #1 first.

## Stays untouched

- Your vault notes. Personal/ is read-only to me. I'll suggest edits as diffs if the model disagrees with a note.
- The flight physics in `dist/model.js`, apart from new demo input patterns.
- The arena, camera, reset viewer, recorder and clip review.

## Not in this round

- Wall exits and air dribble demos. They need ground and wall driving plus ball contact. That's the "walls next" piece.
- The game's own car mesh. No licensed open-source Octane or Fennec mesh exists: fan models either bar redistribution or state no license.

## The one question

Build it as above with a hand-built car? The alternative is Kenney's free Car Kit (CC0, public domain, glTF). It would look more finished, but I'd have to download it, and it's a generic car, not Octane-shaped.
