# Axis Aerial Lab: agent rules

Tyler's personal Rocket League aerial trainer. This is not SixFifty work. Shortcut, the Purpose Ledger, the SixFifty Work vault folder and the SixFifty repos have no part in it. In this repo those rules from ~/.claude/CLAUDE.md don't apply; the rules on how to talk still do.

- Static site in dist/, no build step. Tests: `for t in tests/*.cjs; do node "$t"; done` and `python3 tests/pad.py`.
- Preview: the `axis-aerial-lab` entry in .claude/launch.json, port 8091. The browser caches JS, so refetch with `cache:'reload'` before checking a change.
- Plans and notes go in docs/plans/<date>-<topic>.md, opened beside the chat. Before asking for a yes, write the plan there.
- Source material: the vault folder Home/Personal/Rocket League/ (The Losfeld Method.md, Training plan.md, Skills/). It is read-only: propose edits as diffs in docs/proposals/.
- Check every Losfeld claim in the model and label it agrees, partly, disagrees or model finding. Game numbers come from the RLBot wiki; call estimates estimates.
- One branch per change, stacked PRs. Tyler merges.
- Tyler's controls: left air roll; LB roll left, B roll right, RB boost, A jump, X slide, Y camera toggle, RT gas, LT reverse. Camera: FOV 110, distance 270, height 100, angle −4, stiffness 0.35, swivel 10, transition 1.2.
