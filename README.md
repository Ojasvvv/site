# Ojasv Kushwah

Open `index.html` directly or serve the folder with `python3 -m http.server 8000`. No build or application server is needed. Assets load locally. Biting or sharing a cookie plays a local recording. The speaker button inside the cookie dialog saves a mute preference.

## Change the scene

- `grove.js` draws the island and the monster with Canvas. The scene uses a 576 × 336 grid. The sky, forests, cabin and grass are cached in separate layers. Moving water samples the current frame, including the light from the cabin.
- `style.css` controls the page palette, layout, pixel font, transitions and responsive placement of the interactive areas. The positions of the moon, chimney, lights, waterfall and monster use percentages of the grid.
- `site.js` handles the cookie, keepsakes, campfire, scrolling, search, screenshots, and other surprises. The puzzle and interactive chip live in `puzzle.js` and `module.js`.
- `index.html` contains the portfolio copy and links. The résumé, project screenshots and fonts are in `assets`. The fonts include their licenses.

## Explore

Try the monster, the cabin door and windows, the moon, the chimney, the waterfall, and the lake. Eating the whole cookie or putting it away makes the monster grumpy until you share. Ctrl+K or Command+K opens search. Try typing `sort`, `chip`, `stars`, `cookie` or `rain`. Motion follows the operating system preference and can also be paused in the scene. This setting and the best star game score are saved locally when browser storage is available.

## Sound effect

`assets/bite.mp3` is an edited excerpt of [CrunchyBite.wav by mmg67](https://freesound.org/people/mmg67/sounds/567926/), released under [CC0](https://creativecommons.org/publicdomain/zero/1.0/). The 640 ms lead-in matches the cookie flight. Direct bites skip it.

## Frontend screenshots

These are browser captures from the four public repositories, converted to WebP for the portfolio. Enlarging an image shows the same capture. The GitHub link opens the source.

- [Unified AI Platform](https://github.com/Ojasvvv/Unified-Model-Interface/tree/c2b0d26/client) uses the Model Builder screen. The video background was transcoded from HEVC to H.264 for browser compatibility during capture.
- [Bolide](https://github.com/Ojasvvv/Astrothon/blob/bb403eb/Dashboard.html) uses the repository’s Perseid Complex demo dashboard. The data displayed is illustrative.
- [Hemlock](https://github.com/Ojasvvv/Hemlock/blob/f4525dd/ui/index.html) uses the provenance landing screen.
- [ZeroVault](https://github.com/Ojasvvv/zeckonoid/blob/dbd07ec/src/app/page.tsx) uses the Next.js overview. The project’s frontend is branded ZeroProof.
