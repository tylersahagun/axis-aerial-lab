# Axis Aerial Lab: flip resets

Personal project, not SixFifty. One PR, #7 `flip-reset`, stacked on [#6](https://github.com/tylersahagun/axis-aerial-lab/pull/6).

**Pick:** port RocketSim's wheel rule ([Car.cpp](https://github.com/ZealanL/RocketSim/blob/main/src/Sim/Car/Car.cpp), [btVehicleRL.cpp](https://github.com/ZealanL/RocketSim/blob/main/src/Sim/btVehicleRL/btVehicleRL.cpp), [CarConfig.cpp](https://github.com/ZealanL/RocketSim/blob/main/src/Sim/Car/CarConfig/CarConfig.cpp)). Check it against the five saved RocketSim runs the Resets page already plays.
**Strongest reason against:** wheel friction on the ball isn't ported, and the car's inertia is still an estimate. So how the car tips and slides on the ball is approximate, even when the reset itself is right.

## What RocketSim does
- Each wheel casts a ray straight down from its hard point on the car. Octane: front wheels at (51.25, ±25.90, 20.755), radius 12.5; back wheels at (−33.75, ±29.50, 20.755), radius 15. The rays are 48.8 (front) and 49.6 (back) uu long. They hit the ball like any surface.
- **3 or 4 wheels touching counts as being on the ground.** Your jump and flip come back. Leave the ball without jumping and you have a flip with no timer, the same as rolling off a wall.
- With any wheel touching, the stick does nothing. With 3 or more, a dodge's spin stops too.
- The wheel springs push the car off the ball, and only the car: the ball isn't pushed by the wheels.

## Steps
1. **Physics** ([world.js](../../dist/world.js), [model.js](../../dist/model.js)):
   - wheel rays against the ball;
   - the spring push;
   - the reset rule;
   - no stick while touching.
   The Jump readout shows "reset: flip, no timer".
2. **Check against RocketSim:** replay the Resets page's saved cases (centred pop, 60 uu off centre, no dodge) in the model. Compare:
   - the tick the reset happens;
   - the most wheels touching;
   - whether the dodge after it works;
   - the ball's vertical speed at the end.
3. **Skills page:** the Flip reset card gets a demo and these checks:
   - **The rule:** 3 wheels reset you, 2 don't. A model finding from RocketSim.
   - **Left, then down** (your note, from Losfeld): on the last revolution before the touch, at beat 1, a quarter reverse clock from the reverse tornado turns your belly to the ball. Compared with keeping the reverse tornado, and with right, then down.
   - **Let go of boost** during the quarter turn, so all four wheels touch at once.
   - **Keep holding down** once you're upside down: the back of the car whips the ball up.
4. **Tests:** new `tests/reset.cjs`. It covers:
   - the wheel rays on a flat floor and on the ball;
   - 3 wheels reset you and 2 don't;
   - no timer after a reset;
   - a jump off the ball;
   - the RocketSim cases;
   - each check.

   Then all tests, a browser pass and a screenshot.

## Stays untouched
- Driving on the floor and walls (still the fixed ride height, no suspension).
- The saved RocketSim cases and `tools/reset_cases.py`.
- Your vault notes (read-only).

## Not in this round
- Wheel friction on the ball.
- Dodging along a wall.

## The one question
None blocking. If the left-then-down check can't be made to work with an autopilot, I'll mark it untested rather than force it.

## What building #7 found
| Check | Verdict | Model result |
|---|---|---|
| 3 or 4 wheels reset you | model finding (RocketSim) | Replaying the saved runs: centred, 4 wheels, reset 1 tick after RocketSim; 60 uu off, 2 wheels, no reset; no dodge, flip kept with no timer |
| Left, then down turns your wheels to the ball | agrees | Belly squared to your travel in 5 of 6 tornados, 0.72–0.89 s after beat 1. Straight down: 0 of 6. Staying in the tornado: 3 of 6, only just before the next beat 1 |
| Let go of boost | agrees | Boosting through the turn carries you 279 uu off your line by the touch. Same approach: 16 of 20 reset when you let go, 0 when you boost |
| Keep holding down to whip the ball | disagrees | The stick does nothing while a wheel touches, and the springs push you off, so the back of the car never reaches the ball. Holding down through the touch: 29 of 60 resets against 45 with the stick centred |

- **Beat 1 is a cue, not the cause.** Started a quarter, half or three quarters of a revolution late, the same sweep squares the belly in 4, 6 and 4 of 6. What matters is starting it about 0.8 s before the touch.
- **What breaks a reset is spinning into it.** With the belly square, speed into the ball doesn't matter (200 to 1300 uu/s all reset). A still car resets tilted up to 40° nose to tail but only about 20° side to side. Arriving mid-spin, one wheel touches first, its spring stops you, and the others never land.
- **The demo is staged.** The ball is placed where the car's belly will be, 0.78 s after beat 1, closing at 700 uu/s.
- **#6 numbers moved.** The wheels now touch the ball as you leave the wall, and while any wheel touches the stick does nothing. Wall to air is retuned: no brake tap, 5.3 s, 4 touches. The brake-tap check is still partly: 6 of 6 setups kept with no tap, 4 with 0.1 s, 2 with 0.5 s.
- **Not in it:** wheel grip on the ball (it may be what the whip uses), a Freeplay start for practising resets, and dodging along a wall.
