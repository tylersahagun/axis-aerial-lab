# Move Axis Aerial Lab out of SixFifty

**Done 2026-12-14.** Tyler picked the repo's docs/ folder. Steps 1–6 are done; step 7 is the new session.

**Goal:** Axis Aerial Lab gets its own repo, its own Claude project, its own notes and its own sessions. Nothing about it stays in the SixFifty workspace, memory or vault folders.

## What ties it to SixFifty today

| Tie | Where |
|---|---|
| Preview server entry | `~/Developer/sixfifty/.claude/launch.json` (`axis-aerial-lab`, port 8091) |
| Claude memory | `~/.claude/projects/-Users-tylersahagun-Developer-sixfifty/memory/axis-aerial-lab-project.md` and its line in that folder's `MEMORY.md` |
| Plan notes (4) | `SixFifty Work/Claude/plans/`: [3d](2026-12-14-axis-aerial-lab-3d.md), [skills library](2026-12-14-axis-skills-library.md), [walls and ball](2026-12-14-axis-walls-and-ball.md), [Losfeld note diff](../proposals/2026-12-14-losfeld-note-diff.md), plus this file |
| This chat session | Started in the `~/Developer/sixfifty` project, so it sits with SixFifty work in the app, and PRs #1–#3 are bound to it |
| SixFifty rules | `~/.claude/CLAUDE.md` applies everywhere: plan files go to SixFifty Work, trace work to the Purpose Ledger, and so on. The repo has no `CLAUDE.md` of its own to say otherwise |

Already separate: the repo itself is at `~/Developer/axis-aerial-lab`, outside the SixFifty folder. It's private under your own GitHub account, and the 7:30 pull job doesn't touch it.

Also found: 6 of the 9 commits carry the machine address `tylersahagun@Tylers-MacBook-Pro.local`, because git has no email set. Codex's 3 commits use your Gmail. That isn't SixFifty, but GitHub won't link those 6 commits to your account.

## Steps, in order

1. **Agent rules in the repo:**
   - Add `AGENTS.md` and a one-line `CLAUDE.md` (`@AGENTS.md`), the same pattern as your other repos. The Dell's agents will read the same file.
   - The file says this is a personal project. The SixFifty-only rules don't apply here (Shortcut, Ledger, SixFifty Work notes); the way you like replies does.
   - It also covers how to run the tests and the preview, the Losfeld-checking rule, the PR flow, and the read-only vault folder `Personal/Rocket League/`.
   - Full text below.
2. **Preview server:** add `.claude/launch.json` to the repo with the same `axis-aerial-lab` entry, then delete that entry from `~/Developer/sixfifty/.claude/launch.json`. The other entries there stay.
3. **Claude memory:**
   - Move the project memory into a new memory folder for the repo, `~/.claude/projects/-Users-tylersahagun-Developer-axis-aerial-lab/memory/`, with its own `MEMORY.md`.
   - Remove the file and its index line from the SixFifty memory.
4. **Notes:** move the 4 plan notes and this file out of `SixFifty Work/Claude/plans/`, to the place your answer picks (below).
5. **Git author:** set this repo's email to your Gmail. Rewrite the 6 commits so they carry it too. That force-pushes the three PR branches; the PRs stay open and nothing else changes.
6. **Commit** steps 1, 2 and 4 to the repo on a small branch `own-home`, stacked on #3, as PR #4.
7. **New home in the app:**
   - Start a new Code session in `~/Developer/axis-aerial-lab` with a short brief of where things stand. Bind PRs #1–#4 there.
   - Put that session in a sidebar group called "Axis Aerial Lab".
   - This session stays where it is until you archive it.

## Stays untouched

- The repo's code and the open PRs, apart from the author fix.
- Your vault notes in `Personal/Rocket League/`, which stay read-only.
- `SixFifty Work/Claude/agent-rules/snapshots/Memory Developer-sixfifty.md`, an old snapshot that mentions the project.
- `SixFifty Work/Claude/mtg-hobbit/`, another personal project sitting in the SixFifty notes. Say if you want the same move for it.
- The ChatGPT-hosted trainer page.

## Proposed AGENTS.md

```markdown
# Axis Aerial Lab: agent rules

Tyler's personal Rocket League aerial trainer. This is not SixFifty work. Shortcut, the Purpose Ledger, the SixFifty Work vault folder and the SixFifty repos have no part in it. In this repo those rules from ~/.claude/CLAUDE.md don't apply; the rules on how to talk still do.

- Static site in dist/, no build step. Tests: `for t in tests/*.cjs; do node "$t"; done` and `python3 tests/pad.py`.
- Preview: the `axis-aerial-lab` entry in .claude/launch.json, port 8091. The browser caches JS, so refetch with `cache:'reload'` before checking a change.
- Plans and notes go in docs/plans/<date>-<topic>.md, opened beside the chat. Before asking for a yes, write the plan there.
- Source material: the vault folder Home/Personal/Rocket League/ (The Losfeld Method.md, Training plan.md, Skills/). It is read-only: propose edits as diffs in docs/proposals/.
- Check every Losfeld claim in the model and label it agrees, partly, disagrees or model finding. Game numbers come from the RLBot wiki; call estimates estimates.
- One branch per change, stacked PRs. Tyler merges.
- Tyler's controls: left air roll; LB roll left, B roll right, RB boost, A jump, X slide, Y camera toggle, RT gas, LT reverse. Camera: FOV 110, distance 270, height 100, angle −4, stiffness 0.35, swivel 10, transition 1.2.
```

## The one question

Where should the notes live?

- **My pick:** the repo's `docs/` folder. Everything then lives in one place and travels to the Dell with the code.
- **Against it:** the notes leave Obsidian, so they won't link to your `Personal/Rocket League/` notes.
- **The other option:** a new top-level vault folder, `Home/Rocket League (Claude)/`. `Personal/` itself is blocked to me by the vault-guard hook.
