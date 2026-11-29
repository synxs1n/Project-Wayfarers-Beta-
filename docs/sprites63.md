# Sprites, from 0.22.63

What the owner asked for, in their words, and where each part stands.

## Bosses, guardians, minibosses and ordinary foes
- "their current designs are good, i just want their detail and stances to be looking better"; "i like the added detail and new stance, though
  somethings are weird like varoth hands look like blobs etc, fix weirdnesses like this across all designs"; "dont forget guardians and other
  minibosses". Redraws in another style were turned down three times (tools/sprproto/bosses.py, boss3.py): do not redraw from scratch.
- **Detail (shipped, every foe, in battle):** `v3/mon63.js`. The drawing code (`MART`) runs on `PGS`, a key grid `apx` times finer (apx = backing
  pixels per art pixel on the stage, battle11.js), `bsh` shades at that density, `paintHD(..., {k1:1})` lights it with no Scale2x. One painted
  pixel is one backing pixel. Under `M63.min` (3) the old path stays. Outside battle (Bestiary, cards, map) nothing changed yet.
- **Stance and hands (in batches):** rewrite the boss's `MART` function in the game's own primitives (`bsh` ops, half pixel coordinates are fine).
  Look for: hands and feet that are plain ovals (draw a palm, fingers, a thumb), faces that are two squares and a slot, weapons not gripped,
  limbs without joints. Done: cinderking, thornwarden, drake (drake: detail only). To do: every other Scourge and Calamity (art3.js), the
  Riftkeeper, the guardians (sites.js MINI_BIG variants), elites. Show the owner each batch before shipping it.
- Try a drawing without shipping: `tools/sprproto/hi2.js` (run from tools/chrome with PWHTML set).

## Heroes and walkers
- Approved as mock-ups ("heroes and walkers looks good, green light that"; side heads fixed after "some of the side profile faces/heads of the
  characters look weird"): tools/sprproto/heroes.py, knights.py, front.py. Rules the owner set: keep the current proportions; each wayfarer an
  individual, not a recolour of their class ("the knights look too alike"); the element must be obvious on the character.
- **Being built.** `v3/hero65.js` (not in the build list yet) is the mock-ups' part painter in JS (`Fig65`: poly, ell, limb, rect, render),
  checked in the game page. Tried and ruled out: running the old rig at a finer scale (`rigScale(2)`: its helpers index the grid directly and
  break above 1x), so the rig is new code. Next: the rig from a wayfarer's look (body and class stance, then each hat, hair, weapon, shield,
  cape), Knights first; then poses, walkers and walk frames; then the switch in heroCanvas / walkerCanvas. The owner has asked for this
  several times and does not want to be asked again whether to start.
