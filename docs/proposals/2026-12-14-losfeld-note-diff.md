# Proposed edit: The Losfeld Method, "My notes"

Your note at `Personal/Rocket League/The Losfeld Method.md` is read-only to me. The trainer's flight model disagrees with it in two places, so here is a diff for you to apply if you want it. Nothing has been written to the vault note.

Source: [axis-aerial-lab#2](https://github.com/tylersahagun/axis-aerial-lab/pull/2), Skills page, checked in the model (not in the game).

```diff
 ## My notes

-- 
+- Model check (Axis Skills page, Dec 14): a perfectly round clock drifts about 20° per revolution, left and down. Pitch turns the nose faster than yaw (12.1 vs 8.9), so the up/down half of the loop wins. Try a slightly flat loop, about 80% as tall as it is wide: about 5° per revolution in the model. The double clock goes straight.
+- Starting the clock at up-right fixes a left drift but overshoots to the right in the model. Somewhere between far right and up-right cancels it.
+- Exercise 1 (tornado ↔ reverse tornado) wanders about 12° per revolution in the model. Expect some drift; it's a timing drill.
+- Right wall with left air roll: you leave at 25% and wait 0.86 s for beat 1. Left wall: 0.29 s.
```

## The one question
Apply this to your note, or leave the note as it is?
