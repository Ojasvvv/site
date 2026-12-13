# Ojasv Kushwah

Open `index.html` directly or serve the folder with `python3 -m http.server 8000`. No build or application server is needed. Assets load locally. Biting or sharing a cookie plays a local recording. The speaker in the cookie dialog mutes all sound effects. Larger screens also show sound, rain and motion controls on the island.

## Change the scene

- `grove.js` draws the island and the monster with Canvas. The scene uses a 576 × 336 grid. The sky, forests, cabin and grass are cached in separate layers. Moving water samples the current frame, including the light from the cabin.
- `scenery.js` draws the observatory, lamplit desk, train, woodland chess setting and mailbox. Each illustration has a cached background. Only visible scenes need animation frames.
- `style.css` controls the page palette, layout, pixel font, transitions and responsive placement of the interactive areas. The positions of the moon, chimney, lights, waterfall and monster use percentages of the grid.
- `site.js` handles the cookie, keepsakes, campfire, scrolling, search, screenshots, and other surprises. The puzzle and interactive chip live in `puzzle.js` and `module.js`.
- `story.js` handles the cabin visits, dialogue, trail monster and sound cues. The grove controls the walk and door timing.
- `index.html` contains the portfolio copy and links. The résumé, project screenshots and fonts are in `assets`. The fonts include their licenses.

## Explore

Tap the green monster or its floating “HI” bubble. Sharing makes it happy. Dismissing a partially eaten cookie is safe. Eat the last bite and it walks into the cabin. Knock and promise to share to coax it back outside. Each return takes another exchange. After five promises, breaking the fifth one locks the door until reload.

The orange monster above Profile has a separate story. Move the pointer away to resume hopping after a poke. Poke it twice for warnings, then once more for three bursts of pixel stars. Apologize to start over. Refreshing the page resets both monsters.

Tap the observatory to send meteors across the sky. Pet the sleeping cat above Profile to wake it up.

Ctrl+K or Command+K opens search. Try typing `sort`, `chip`, `stars`, `cookie` or `rain`. Motion follows the operating system preference and can also be paused in the desktop scene. Paused motion skips the walk and footsteps. Motion, sound preferences and the best star game score are saved locally when browser storage is available.

## Sound effects

`assets/bite.wav` uses the supplied Mixkit recording “Animal eating herb” (2241), converted to 16-bit stereo at 44.1 kHz. The 640 ms lead-in matches the cookie flight. Direct bites skip it.

The other supplied recordings were trimmed and level-adjusted for the scene.

- `assets/leaves.mp3` from `freesound_community-walking-through-leaves-44621.mp3`
- `assets/shut.mp3` from `spyderst-door-shut-586825.mp3`
- `assets/burst.mp3` from `freesound_community-clean-machine-gun-burst-98224.mp3`

## Frontend screenshots

These are browser captures from the four public repositories, converted to WebP for the portfolio. Enlarging an image shows the same capture. The GitHub link opens the source.

- [Unified AI Platform](https://github.com/Ojasvvv/Unified-Model-Interface/tree/c2b0d26/client) uses the Model Builder screen. The video background was transcoded from HEVC to H.264 for browser compatibility during capture.
- [Bolide](https://github.com/Ojasvvv/Astrothon/blob/bb403eb/Dashboard.html) uses the repository’s Perseid Complex demo dashboard. The data displayed is illustrative.
- [Hemlock](https://github.com/Ojasvvv/Hemlock/blob/f4525dd/ui/index.html) uses the provenance landing screen.
- [ZeroVault](https://github.com/Ojasvvv/zeckonoid/blob/dbd07ec/src/app/page.tsx) uses the Next.js overview. The project’s frontend is branded ZeroProof.
