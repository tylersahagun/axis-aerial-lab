# Axis Aerial Lab

[Open private trainer](https://axis-aerial-lab-6d3c.tylersahagun942450.chatgpt.site) · [Losfeld thesis](https://www.youtube.com/watch?v=NTOBUcqFLVs) · [Duet handoff](DUET.md)

An original educational flight model for Xbox controller practice. There are no game assets, game connections or automated gameplay. Open dist/index.html directly, or run `python -m http.server 8080 --bind 127.0.0.1 --directory dist` and open http://localhost:8080. No build or dependencies. GitHub changes do not automatically deploy to the private trainer.

## Make the first rep count

1. Center orbit, No roll, 0.25×. Watch gold velocity continue sideways while mint thrust points inward and upward. This starts in flight. The target is a 10-second lap at 1,200 uu radius, not a launch recipe.
2. Choose LB, See a miss, Test a change. At 0.15 seconds, try letting RB go. Inspect the purple branch. Compare the position 0.9 seconds later. Try it records a fresh model run at the selected speed. After recording, scrub to a moment, then test a change. Use Field guide to recall up to five tries. Export JSON for lasting storage.
3. Single input. Compare 0° and 180° with the same brief stick movement. Losfeld clock compares stick phase with integrated spin around the nose. Gold marks the reference. Test Fast aerial for neutral between jumps.
4. In Xbox Free Play try five quarter arcs. Count stable exits. Work toward wide Pillars loops, controlled wall pops, matching speed beneath the ball, a confirmed reset, a directed pop, then a defended goal. The app does not simulate ball contact or awarding a flip.

## Dell video and controller workflow

Use Windows 10/11, Python 3.10+, a standard XInput controller and local Free Play on the PC. Start a screen recording that includes the game. In this folder run `py tools/record_pad.py --seconds 45`. Switch back to Free Play, make a single isolated A jump as a marker, wait, then try the drill. Stop video and keep the matching JSON from captures. Use --pad 1 if needed. The recorder reads only the specified pad, even while the terminal is unfocused. Stop early with Ctrl+C. It does not record the screen, read game memory, or transmit anything. Actual sample rate varies. Check for missed presses or duplicated devices.

Open Clips, choose video and pad log, pause at the marker jump, align first A and verify against a second visible action. Adjust offset for delay. For Xbox-only footage, review video without a log. The PC log cannot measure a controller paired only with a console. Clips have no automatic pose estimation, reset detection or counterfactuals. A controller sample is not proof of the input the game processed. Avoid committing footage, logs or vault files.

## Model contract

- dist/model.js integrates an orthonormal body frame, angular velocity, gravity and thrust at 120 Hz. A feedback controller follows the orbit by correcting position, velocity and nose direction. The boost switch uses a 0.2 s duty cycle. Demo steering amplitudes are simulated commands. No deadzone or aerial sensitivity transformation is applied. Real input may differ. Roll keys are LB and B. Free air roll is unused.
- dist/coach.js branches from a recorded state, edits up to 22 ticks, then reuses later inputs to a horizon of up to 108 ticks. Orbit score is position distance to a timed target. Clock and pulse score use angular nose error to the example, fast aerial uses height shortfall. Rankings are local to this limited candidate set. Clock phase uses consecutive off-center samples and assumes the shown starting reference.
- axis-1 exports are pre-step states and commands. On import, states are regenerated from controls. Gamepad samples are observed at animation frames and held across model ticks. axis-pad-1 stores elapsed seconds and measured Windows controls. The clip viewer aligns those observations manually. Never treat either format as a game replay.
- Simplifications include air throttle, instantaneous boost, jump timing, no dodges or contacts, unlimited boost, and an illustrative 50% dodge threshold. X and Y log only. A acts only in Fast aerial. No venue geometry, walls or ceiling. The diagram magnifies the car. PC hardware calibration and game validation remain open.
- Run `node tests/model.cjs`, `node tests/clip.cjs`, and `python tests/pad.py`. Synthetic checks cover timing, orientation, branch replay, input decoding and alignment. Hardware verification still requires a real PC take.

## Next experiments

Compare predicted versus observed nose motion across ten paired 1-second clips before offering real-flight corrections. Add session-specific deadzone, sensitivity and game speed. For contact physics evaluate [RocketSim](https://github.com/ZealanL/RocketSim). For state-based estimates see [RLGym Tools inverse aerial controls](https://github.com/RLGym/rlgym-tools/blob/main/rlgym_tools/rocket_league/math/inverse_aerial_controls.py). Label inferred inputs. Use offline analysis only. The model draws on [Sam Mish’s aerial dynamics](https://www.smish.dev/rocket_league/aerial_control/) and [RLBot values](https://wiki.rlbot.org/v5/botmaking/useful-game-values/). For the requested visual inspiration see the [Reddit reference](https://www.reddit.com/r/RocketLeague/s/oYKyN7PBAR). Its footage was unavailable during implementation.
