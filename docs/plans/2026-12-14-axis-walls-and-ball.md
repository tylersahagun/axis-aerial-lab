# Axis Aerial Lab: walls, ramps and the ball

Personal project, not SixFifty. Repo: [axis-aerial-lab](https://github.com/tylersahagun/axis-aerial-lab). This builds on [#2](https://github.com/tylersahagun/axis-aerial-lab/pull/2) and ships as PR #3, stacked on it.

**Pick:** build ground, wall and ball physics in the browser model, so you can drive it live with your pad: floor, ramps, walls, jumping off the wall with the revolution meter running, and hitting the ball.
**Strongest reason against:** it is approximate. RocketSim is exact, but it needs the arena collision meshes dumped from a PC copy of the game, and it only plays back precomputed runs.

## Steps, in order
1. **Collision shape** ([arena.js](https://github.com/tylersahagun/axis-aerial-lab/blob/skills-library/dist/arena.js)). The arena becomes one solid shape with 256 uu curves where the floor, walls and ceiling meet, and open goals. The drawing matches it, so what you see is what you hit. This adds the ceiling curves.
2. **Ball** (new `dist/world.js`). Gravity, drag, a 6000 uu/s cap, bounces that keep 60% of the speed into the surface, and rolling friction. Constants come from the RLBot wiki and RocketSim.
3. **Driving on surfaces** (`world.js`):
   - throttle, boost, brake, coast and steering curves from the RLBot wiki;
   - the sticky force that holds you to a surface, and the ramp-to-wall transition;
   - falling off a wall when you're too slow;
   - landing on your wheels;
   - jumping off any surface along your roof.
   Once you leave a surface, the current flight model takes over unchanged.
4. **Car hits ball** (`world.js`). A hitbox-versus-sphere test and a rigid bounce, plus the game's extra "Psyonix" push, which is weaker at higher speeds.
5. **Freeplay drill** ([index.html](https://github.com/tylersahagun/axis-aerial-lab/blob/skills-library/dist/index.html), [main.js](https://github.com/tylersahagun/axis-aerial-lab/blob/skills-library/dist/main.js)). Spawn on the floor with the ball at centre and drive with your pad or keys. Y toggles ball cam and the meter runs. Try it records the run as it does now.
6. **Skills demos** ([skills.js](https://github.com/tylersahagun/axis-aerial-lab/blob/skills-library/dist/skills.js)):
   - "Getting off the wall" becomes a real run: drive up the right wall, jump and tornado, starting at 25% of the revolution.
   - A new demo hits the ball off the wall.
   - Air dribble stays text only unless the touches come out reliable.
7. **Tests and browser check.** New `tests/world.cjs`:
   - a dropped ball keeps 36% of its height on the bounce;
   - you can drive up the ramp onto the wall and stay there;
   - you fall off when stopped on the wall;
   - a jump off the wall leaves along the roof;
   - you land on your wheels;
   - the ball can roll into the goal;
   - a hit at 1000 uu/s sends the ball the expected way.
   Then a browser pass on every page.
8. **Push** branch `walls-and-ball` and open PR #3.

## Stays untouched
- The air physics in [model.js](https://github.com/tylersahagun/axis-aerial-lab/blob/skills-library/dist/model.js) and the four existing drills.
- The Resets page's RocketSim cases.
- Your vault notes.
- PRs #1 and #2. Merge them first.

## Labelled as estimates
The sticky force, the fall-off rule, the car-ball push and the ramp, ceiling and corner curve radii are approximate. The page will say so where they show up.

## The one question (not blocking)
Do you have Rocket League on a PC? If so, I could later dump the arena meshes and check these runs against RocketSim's exact physics.
