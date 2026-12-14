# Car cam and nose-up turns (PRs #11 and #12)

Tyler's report: the chase view "looks from the tail of the car", which isn't how Rocket League's camera works with ball cam off. He also wanted a simple left and right turn with the nose almost straight up, because the long flights across the map hide the small control.

## What the game's car cam does
The source is a community decompile of `CameraState_Car_TA` in the [carball notes](https://github.com/auoie/carball/blob/main/notes/camera.md), with a TypeScript port in the same repo. The BakkesMod SDK's camera wrapper matches its class and method names. It is one unofficial source, so its rates are the game's as read there, not measured by us.

**Air.** The camera ignores the nose. Each tick it turns part of the way toward the car, as seen from where the camera already is. The turn rate is 35/s at rest and falls to 10/s at 2,300 uu/s. So the camera trails your path, your velocity. If the velocity points back toward the camera, the target's pitch flattens by 1 − v_xy/2300.

**Ground.** The camera looks along the nose, tilted by the angle setting. Its turn rate is 13.39 × (1 + 2.427 × stiffness)/s. The ground and air rules blend over 0.25 s after takeoff and over 0.5 s after landing.

**Settings.**

| Setting | What it does |
|---|---|
| Height | Raises the point the camera looks at. The camera sits at that point, back along the view by the distance. |
| Stiffness | Adds 0.05 × speed × (1 − stiffness) of distance, smoothed. Also removes the look-at lag of up to 100 uu. |
| FOV | Widens 5° at 2,300 uu/s and 10° when supersonic, at most 25°/s. |
| Swivel | Right-stick free look only. Not modelled. |
| Transition | Sets the ball cam blend time: 0.5 × (1 − clamp(T − 1, 0, 1)), so 0.4 s at 1.2. |

**Roll.** The camera never rolls in the air. On the ground it takes the car's up.

**Losfeld's "if the camera doesn't swing, you went straight":** model finding. The camera now swings only when your path bends.

## What changed in the trainer
- **Camera:** `dist/camera.js` filters the camera from the first tick, so scrubbing gives the same frame. Every lesson demo keeps the car on screen.
- **Fast turns:** the biggest one-tick turn is about 5°. It comes after a half flip lands, or after leaving a wall: the game's own fast ground turn.
- **First frame:**
  - Nose straight up: the camera starts level, behind the side the roof faces away from.
  - On the ground: the camera starts along the nose, not the velocity.

## Small turns, nose up (lesson 4, first part)
- **Setup:** nose 88° up, LB held, boost on 62% of each beat to hover.
- **Inputs:** the stick is centred except for a tap of 0.15 of a revolution at beat 1. Down-right comes on the second revolution and up-right on the fourth.
- **Model check (agrees):** with the stick centred, the nose holds still.

| Tap | Lean |
|---|---|
| Down-right | 11° left, 12° toward you |
| Up-right, after it | 14° back right |

- **Hover:** the car stays inside 483 × 552 × 141 uu over four revolutions.

Two more model findings from the scan:
- **"Finish the loop" when nose-up:** it adds the single clock's drift, about 28° off after the two turns. So this demo centres the stick after each tap.
- **Pure side leans:** straight down at beat 1 leans you left with no lift, and straight up leans you right. Losfeld's down-right and up-right also tip the nose toward you.

## Not done
- No right-stick swivel.
- The camera takes the car's full up on the ground; the decompile says it takes a tenth of the car's roll.
- The rates come from one decompile, not from captures of the game.
