# Publish Axis on GitHub Pages

Your answer on 2026-12-16: **public repo + GitHub Pages**. The address will be https://tylersahagun.github.io/axis-aerial-lab/.

## Done (no yes needed)

[#16](https://github.com/tylersahagun/axis-aerial-lab/pull/16) is stacked on [#15](https://github.com/tylersahagun/axis-aerial-lab/pull/15):
- [.github/workflows/pages.yml](../../.github/workflows/pages.yml): each merge to main runs the tests, then publishes `dist/`.
- [README.md](../../README.md) and [DUET.md](../../DUET.md) point at the Pages address instead of the old ChatGPT-hosted trainer.
- The Lab and Clip review pages say "your PC" instead of "the Dell".

What I checked:
- Every page (Today, Lab, Ball spin, Resets, Clip review) loads from an `/axis-aerial-lab/` subpath, the way Pages serves it. No files are missing and there are no console errors.
- All file paths are relative and match their file names' case.
- All tests pass.

## What goes public

Making the repo public opens all of this, not just the site:
- every file;
- the full history of 26 commits, which show your Gmail;
- PRs #1–#16.

Three items that weren't in my last message:

| Where | What | Can it be taken back? |
|---|---|---|
| [2026-12-14-axis-aerial-lab-3d.md](2026-12-14-axis-aerial-lab-3d.md), line 3 | A ChatGPT share link to the "Plan Rocket League Project" thread | No, it stays in history. Deleting the share in ChatGPT (Settings → Data controls → Shared links) kills the link. |
| README.md and DUET.md history | The old trainer's address, `axis-aerial-lab-6d3c…chatgpt.site` | No. It's gone from the current files, but history keeps it. |
| [2026-12-14-axis-move-out.md](2026-12-14-axis-move-out.md) | How your SixFifty notes and Claude setup are laid out, plus a mention of mtg-hobbit | No, it stays in history. |

There are no secrets, tokens or passwords anywhere in the history: I searched every commit.

## Steps after your yes

1. **Font license:** download `OFL.txt` (4,377 bytes) from github.com/jpt/barlow into `dist/fonts/`, then commit it to #16. The font's license requires that its full text ships with the font.
2. **Visibility:** make the repo public.
3. **Pages:** turn it on, with "GitHub Actions" as the source.
4. **Go live:** the site appears once you merge #1–#16 into main. Until then main has no workflow, so nothing deploys.

## Left alone

- The vault.
- The git history: no rewrite, so the stacked PRs keep working.
- Your other repos.
- The ChatGPT share itself. Only you can delete it.

## The question

Should I download the license file, make the repo public and turn on Pages?
