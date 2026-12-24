---
"gertie": minor
---

Gertie has its own way of moving, at a strict 60 frames a second.

- The house move: one lead a scene winds up, lands and settles, with timing set by its weight. New presets `land`, `windUp`, `jolt`, `arcIn`, `overlap` and `contact`, the `<Lead>` text part, and `weight` and `ease.fall` in every style. New `references/principles.md` applies the twelve principles of animation to films of type, screens and 3D.
- `npm run lint` enforces the house rules: scenes name no colour, typeface or curve of their own, nothing animates layout, `filter` or `boxShadow`, and scenes use the scene clock instead of timers and random numbers. `npm run shots` reports a scene where two things land.
- `npm run smooth` times every frame against 1/60 s, as a computer four times slower would see it. The depth, recap, interface and world kits no longer move anything by changing layout.
- Films export at 60 fps unless `deck.fps` or `--fps` says otherwise.
- `npm run record` steps the film one frame at a time instead of filming it in real time, so no frame is dropped or late, and a server without a graphics card gives smooth 3D. Scenes are shared between up to four browsers (`--workers`); how many makes no visible difference to the frames.
- New options: `--scene <id>`, `--from` and `--to` export part of the film with its sound; `--fps`, `--out`, `--workers`, `--tail`, `--hold` and `--silent` join the environment variables.
- `npm run shots` takes each shot at the exact second asked for, and no longer waits for scenes to play.
- Exports are converted and tagged as BT.709, so brand colours match in players that expect it.
- Every component on the scene clock shares one animation loop, and autoplay no longer drifts later with each scene.
- A very short music loop no longer hangs the export.
- Bars in the recap kit's `BarList` are in true proportion; the longest used to be cut to 85% while the others were not.
