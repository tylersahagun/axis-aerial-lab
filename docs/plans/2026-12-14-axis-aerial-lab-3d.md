# Axis Aerial Lab: real scale, real speed, your camera

Personal project, not SixFifty. Source: ChatGPT thread [Plan Rocket League Project](https://chatgpt.com/share/6b2048d0-6e70-83e8-aa8c-089e9a2026d4). Repo: [tylersahagun/axis-aerial-lab](https://github.com/tylersahagun/axis-aerial-lab) (private).

## Where it stands (Dec 14, 2026)

| Ask in the thread | Landed? |
|---|---|
| 1. Trainer: orbit, single input, Losfeld clock, fast aerial, recorder | Yes, [commit 6575e7d](https://github.com/tylersahagun/axis-aerial-lab/commit/6575e7d) (12:25 MT) |
| 2. RocketSim reset viewer, inverse solver, 240 Hz pad logger | Yes, [commit aa966b7](https://github.com/tylersahagun/axis-aerial-lab/commit/aa966b7) (12:39 MT) |
| 3. Octane or Fennec hitbox, true ball size | No. ChatGPT worked 3 min, nothing pushed |
| 4. Real-time speed with 100% to 5% steps; chase camera with your settings | No reply in the thread |

Today the trainer is a flat 2D canvas with a magnified, illustrated car. Speeds are 0.1×, 0.25×, 0.5×, 1×. Only the reset viewer uses the true ball radius.

## Steps

1. Clone to `~/Developer/axis-aerial-lab` on a new branch `3d-real-scale`.
2. **Scale.** Everything in game units. Octane hitbox 118.01 × 84.20 × 36.16, offset 13.88 forward, 20.75 up. The Fennec uses the same hitbox, so one box covers both. Ball radius 91.25 from RocketSim's constants (cross-check against the RLBot value). The car body is a plain shape cut to that box, not the game's mesh.
3. **3D view.** Swap the 2D canvas in `dist/render.js` for a three.js scene: field floor at true scale, ball, car, boost and stick overlays kept.
4. **Speed.** Sim runs at 120 Hz in real time. Speed picker: 100, 90, 80, 70, 60, 50, 30, 10, 5%.
5. **Camera.** Chase camera from your settings: FOV 110 (converted from horizontal), distance 270, height 100, angle −4, stiffness 0.35, swivel 10, transition 1.2, no shake. Y toggles ball cam, as on your controller.
6. **Fast aerial.** Check the car pitches back on the first jump the way the game does; fix the demo inputs if not.
7. Run the four existing tests, open it in the browser pane, send you a screenshot.
8. Push the branch and open a PR in the repo. You merge.

## Stays untouched

- The live ChatGPT-hosted trainer (GitHub pushes don't update it). I can publish the new build as a private Claude artifact instead.
- `tools/record_pad.py`, `tools/reset_cases.py`, `dist/cases.js` and the reset viewer.
- Your binds, your Obsidian Losfeld notes, the Dell.

## Related

Two older Codex threads on this Mac: "Find Rocket League camera tips" (Oct 6) and "Find Rocket League API access" (Nov 20).

## The one question

Build steps 1–8 on a branch?
