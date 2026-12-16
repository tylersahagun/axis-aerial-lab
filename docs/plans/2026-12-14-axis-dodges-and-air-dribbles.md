# Axis Aerial Lab: dodges and air dribbles

Personal project, not SixFifty. Repo: [axis-aerial-lab](https://github.com/tylersahagun/axis-aerial-lab). This work goes in two PRs stacked on [#4](https://github.com/tylersahagun/axis-aerial-lab/pull/4): #5 `dodges`, then #6 `air-dribble`.

**Pick:** take the dodge code straight from RocketSim's source ([Car.cpp](https://github.com/ZealanL/RocketSim/blob/main/src/Sim/Car/Car.cpp), [RLConst.h](https://github.com/ZealanL/RocketSim/blob/main/src/RLConst.h)). The RLBot wiki has no dodge page; RocketSim got most of these numbers from RLUtilities. Then switch car-ball touches to RocketSim's rule and build the air dribble demos on top.
**Strongest reason against:** the dribble demos are flown by an autopilot, not a human rhythm. The touch is still a simplified hitbox-versus-sphere test, not the game's collision.

## PR #5 `dodges`

1. **Dodge physics** ([model.js](../../dist/model.js)), from RocketSim:
   - The second press of A is a dodge when |stick x| + |stick y| + |air roll| ≥ 0.5; otherwise it's a double jump. So holding LB as you press A flips you sideways.
   - Impulse: 500 uu/s flat along the stick direction, relative to the car's heading. The side part grows with forward speed, to 950 at 2300. A back flip gives 533 at rest and 1333 at full speed. A front flip always gives 500.
   - Rotation: 260 rad/s² of roll for the side part and 224 of pitch for the front/back part, for 0.65 s, capped at 5.5 rad/s. The stick does nothing while you flip.
   - Flip cancel: pull the stick against the flip and its pitch stops, in proportion to how far you pull. After the flip, pitch stays locked for another 0.3 s.
   - Float: from 0.15 s to 0.65 s into the flip, falling speed loses 35% each tick (until 0.21 s, any vertical speed does).
   - Window: 1.25 s, counted from the end of the first jump (letting go of A, or 0.2 s), not from the press. Today the model counts from the press. Leave a surface without jumping, say off a wall, and the flip has no timer.
   - Stall: LB + stick far right + A. The side parts cancel, so there's no push and no spin, but the float still runs. That's the tornado input.
2. **Skills page:** a new Dodges group. Front, side, back and diagonal flips; flip cancel and half flip; speed flip (checked against your Speed flip kickoff note, which isn't Losfeld); stall; "let go of LB before the second jump" on a fast aerial. Each card gets a demo and a check.
3. **Freeplay** ([main.js](../../dist/main.js)): dodges already work with your pad, because Freeplay uses the same flight step. Add a Flip readout: ready, time left, or used.
4. **Tests:** new `tests/dodge.cjs`. It covers the impulse at rest and at full speed in each direction, the deadzone, LB + A flips left, the stall, cancel, the window, falling off a wall, and the float.

**Added while building #5:** a front flip off a short hop ended standing on its tail, because body contact couldn't tip the car. Each hitbox corner that hits a surface now gets a rigid impulse with RocketSim's car-world friction (0.3) and restitution (0.3), so cars tip onto their wheels. The car's inertia is an estimate: a solid box the size of RocketSim's Octane collision box.

## PR #6 `air-dribble`

5. **Car-ball touch** ([world.js](../../dist/world.js)), from RocketSim's [Ball.cpp](https://github.com/ZealanL/RocketSim/blob/main/src/Sim/Ball/Ball.cpp):
   - no bounce off the car (restitution 0), and friction 2.0, so the ball can ride the roof and nose;
   - the extra push repeats every other tick while you stay in contact (today it fires once per touch);
   - its direction squashes height to 35% and cuts the forward part to 65%. The world model already does this.
6. **Dribble demos** (`patterns.js`, `world.js`). An autopilot holds LB and keeps the nose under the ball:
   - **Ground to air:** carry the ball on the roof, pop it with a jump, boost under it and touch it toward goal.
   - **Wall to air:** roll the ball up the right wall, follow it, jump, tornado until beat 1, then dribble.
7. **Skills page:** the text-only Air dribble card becomes these two demos. Each shows touches, ball height and time between touches. They check your notes' claims that the model can test:
   - hit the ball from below, never from the front;
   - a brake tap keeps you under the ball;
   - fast up/down keeps the nose steady under the ball.
8. **Freeplay setups:** a Start menu with three choices: ball at centre (as today), ball on your roof, or ball rolling to the right wall. You can then practise both setups with your pad.
9. **Tests:** new `tests/dribble.cjs`:
   - the ball rides the roof while you drive;
   - the pop lifts it;
   - each demo makes at least 4 touches without dropping the ball;
   - everything stays in the room.

   Then all tests, a browser pass on every page and a screenshot.

**What building #6 found:**
- The model's ball loses about half its speed going up a ramp, so your 45° midfield roll only climbs to about 740 uu. The wall-to-air demo rolls the ball in at 2,350 uu/s, 12° off straight at the wall, and climbs to about 1,100.
- The ground-to-air autopilot holds the ball up about 4 s (17 touches) but can't lift it above about 420 uu. A first version looked like 7 s because it counted driving with the ball on the roof; a dribble now ends when the car lands.
- Brake tap: **partly**. Half a second loses the ball (2 of 6 wall setups kept, against 6 of 6). A 0.1 s tap changes little, because in this setup the ball reaches the wall faster than you anyway.
- From below: **partly**. The touch itself pushes the ball off just as hard from any side; from below wins only because your boost holds you both up. The ground touch into the wall, which your note means, isn't tested.
- Fast up/down: the Air dribble card now shows the existing up/down check (agrees) rather than a new one.
- The question below: built right wall only, as your note says. A left-wall start is one line in `world.js` if you want it.

## Stays untouched
- Air control in model.js (torque, damping, boost, the 5.5 cap). Only jumping and dodging change.
- The arena, camera, Resets page and clip review.
- Your vault notes (read-only). If the model disagrees with a note, a diff goes in `docs/proposals/`.
- PRs #1–#4. Merge those first.

## Not in this round
- Flip resets. They need the wheels-on-ball rule (three wheels touching counts as landing), which builds on step 5.
- Dodging along a wall or the ceiling while driving on it. You still have to jump off first.

## The one question (not blocking; I'm building it now)
Freeplay setups (step 8): ball on roof and ball to the right wall. Do you want a left-wall setup too, or only the hard wall, as your note says?
