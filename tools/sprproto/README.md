# Sprite redesign prototype (mock-ups only, not used by the game)

Python painters used for the sprite sample sheets. Nothing here is loaded by the build.

- `px.py`: part painter (shapes at real resolution, hue shifted ramps, coloured line art). `heroes.py`, `knights.py`, `front.py`: the hero and
  walker designs the owner approved ("heroes and walkers looks good, green light that"): each wayfarer individual, the element built into the gear,
  three quarter heads with a real profile.
- `px3.py`, `boss3.py`: form-lit painter (every shape carries a surface direction; limbs carry along/across coordinates so scales follow the body).
  Boss and foe redraws are still being iterated; the owner wants them "closer to their old designs just better quality", "a major bump in quality".
- `hi.js`: repaints a monster from its own `MART` drawing at twice the grid (run from tools/chrome with PWHTML set); `boss.py` is the polish pass.
- `old.js`: exports current sprites as raw PNGs. `bosses.py`, `foes.py`: earlier redraws the owner rejected (kept for reference).

Needs Pillow and numpy. Outputs are written to the working directory.

`hi2.js` (the direction the owner asked for on bosses and foes: "their current designs are good, i just want their detail and stances to be
looking better"): paints a monster from its own `MART` drawing on a grid twice as fine, with `bsh` shading at that grid too (option A), and
holds a reworked Cinderking (`__ck2`: new stance and added detail in the game's own primitives, option B). The owner rejected the from-scratch
redraws in `bosses.py` and `boss3.py`.
