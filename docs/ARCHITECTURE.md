# How this site works

This describes the code at commit `a3a1a59`, before any change. Measurements are in [baseline/README.md](baseline/README.md).

## Files and when they load

| File | Holds | Loads |
|---|---|---|
| `index.html` | markup, styles, card text, main 3D engine | first |
| Three.js 0.160 (jsDelivr), Hanken Grotesk (Google Fonts) | library, main font | first |
| `pages.css` | inner-page styles | first, although only pages use it |
| `look.json`, `next.json`, `back.json` | face pictures | first; the screen waits for all three |
| `drone.json`, `astro.json` | two 3D models | first, in the background |
| `card/`, `img/krishi1.jpg`, `img/tripne1.jpg` | objects on the Projects card | first, although only card 5 shows them |
| `a` to `y` `.mp4` | 17 face films | all of them, one after another, once the screen is ready |
| `pages.js` | text and logic of all twelve pages | 6 seconds after start, or on the first click |
| `kit.js`, `props.js`, `desk.js`, `garden.js`, `reel.js`, `road.js`, `site.js` | inner-page scenes | when their page opens |

`index.html` has two scripts. The first is a classic script with the card text (`JOBS`, `WORK`, `EDU`, `SK`, `SEC`) and card buttons. The second is the module with the engine. They share global names.

## The data files

**`look`, `next`, `back`** each hold `{ "img": [...] }`: WebP pictures of the face, 1000x720 with transparency, stored as base64 text.

| File | Pictures | Used for | Bytes as raw WebP | Sent today |
|---|---|---|---|---|
| `look` | 17 | resting face (picture 0) and the blink (0 to 15) | 0.554 MB | 0.550 MB |
| `next` | 80 | arm stroke for a swipe forwards, **and the opening animation** | 2.193 MB | 2.179 MB |
| `back` | 77 | arm stroke for a swipe backwards | 2.216 MB | 2.203 MB |

- No picture is repeated within or between the files.
- Compression already undoes the base64 overhead, so a binary file would **not** download smaller. It would save memory and decoding, and pictures could be used as they arrive.
- `drone.json` and `astro.json` are base64 GLB models. As plain GLB with Brotli they would be about 0.18 and 0.13 MB, against 0.20 and 0.17 MB today.

## Start-up

1. Build the renderer, the light, the wall, six big words, six cards and eight visitors.
2. Wait for `look`, `next` and `back`, showing "Loading ... MB".
3. Unpack the first pictures, hide the label, then `go(0, 1)`: the opening is a normal forward swipe to the About card.
4. Download all 17 films in random order.

## Main loop

`step(dt)` runs once per screen refresh, with `dt` at most 0.05 s. It stops when the tab is hidden or when an inner page has fully opened. In order:

1. Name effect on the About card, pointer smoothing.
2. The person: swipe pictures, a film, a blink, or the resting face.
3. The visitor (`sail`), its trail, fireworks and sound.
4. Cards and big words, then the coloured "jelly" inside the letters.
5. Drawing. Layer 1 is the wall, words, man and anything behind him. Layer 2 is a visitor in front of him. Layer 0 is the cards. Card text is real HTML placed by `CSS3DRenderer`.

A visitor above the card text (layer 3) is drawn first, then copied to a second canvas, `#over`, with its shadow. One frame can therefore draw the scene up to four times.

## The face

- **Pictures.** `frame()` unpacks a picture when it is about to be needed. `trim()` keeps at most 72 (46 on narrow windows). A full-size one takes about 2.9 MB of memory, plus its copy on the graphics card.
- **Films.** `film()` downloads a whole file, keeps it as a blob, and makes a video element and a texture. Nothing is ever released.
- **Transparency.** Each film is 1000x1440: colour in the top half, transparency in the bottom half. A shader joins them.
- **Format.** MP4 if the browser plays H.264, otherwise WebM. Both have the same size, 24 frames a second and the same frame count for all 17 films.
- **Joining.** `live` fades between pictures and film in about 0.2 s. Every film starts and ends with him facing the camera.

### Eye tracking

`GAZE` has one `[sideways, up or down]` angle, in degrees, for every second film frame. `look(film, frame)` turns it into a direction, and the flight path is built along those directions. Frame count, order and rate must never change.

`flight()` reads `currentTime * 24`, and `sail()` moves the visitor to match. If the film stalls, the visitor waits with it.

## Visitors

- `next()` scores every allowed visitor, film and way of leaving. It uses each card's favourites, recent history and chance, and avoids recent films and visitors.
- **It only chooses among films that have finished downloading.** Loading on demand means choosing first and downloading second.
- `CAST` is the final list of allowed combinations. `ok0_` and `calm_` are never called, so `good_`, `KEEP` and `PHX`, which only serve `ok0_`, have no effect either.
- `plan()` picks a path builder: `aim`, `planCross` or `planOld`. The rover uses `route()`.
- There is a pause of 3 to 6.5 s between visits. If the visitor is called away, `part()` sends it out by the nearest side.
- `flown` in localStorage holds the last six pairs, so a new visit does not start with the same one.

## Swipe

- Dragging, the wheel, arrow keys, the arrows and the dots all call `go(to, dir)`.
- `sw.t` runs from -0.24 to 1.75 s. `TL` maps time to picture number. `HIT` (0.37) is when the hand meets the card, `OUT` (0.74) is how long the card takes to leave.
- If a film is playing, `rewind()` first brings the face back to the camera: it speeds the film up, or plays back small copies of the frames just shown (`ring`, up to 100).
- One more swipe can wait in `queue`.
- With reduced motion, the change is instant and no visitors fly.

## Inner pages

- `launch(key, button)` sends a visitor from the button, imports `pages.js`, opens the page with a growing circle and adds a history entry. The address does not change.
- `shut()` reverses this. Escape, the back button on the page and browser Back all lead to it.
- Links between pages (`data-go`) swap the content without a history entry, so Back always returns to the cards.
- `PG` maps each key to `{ c: class, t: title, h: html, run(), stops() }`. `run()` adds functions to `F`, called on every frame. Clean-up goes in `opt.off`.
- `glider()` controls page scrolling: one wheel turn moves to the next stop.

| Page | Scene |
|---|---|
| btech, xii, x | `desk.js`: 3D desk, letter and objects from `props.js` |
| nielit | `garden.js`: 3D iris flowers, plus a 2D chart |
| krishi | `reel.js`: 41 pictures from `farm/` |
| tripne | `road.js`: 2D canvas with `trip2/` pictures |
| ruh | SVG, plus `site.js`: 61 pictures from `film/`, which are missing |
| iocl, skills, motion, safety, attend | HTML, SVG and CSS |

## Sound, settings, review panel

- Every sound is generated in the browser; there are no sound files. Sound starts on the first click unless it was switched off (`snd` in localStorage).
- `?review` shows a button that plays any flight by number. Notes go to `flightNotes` in localStorage. The code always loads.

## Switches for testing

Set these before the page starts:
- `self.manualClock`: the loop stops, `step(dt)` moves time, and `dbg` exposes the engine.
- `self.manualPage`: the same for inner pages, through `pageStep(seconds)`.
- `self.noDraw`: everything runs except drawing.

## Problems found while reading

1. `film/00.webp` to `film/60.webp` are not in the repository and return 404 on the live site. The building scene on the Rapid Innovation page shows text but no building.
2. All 17 films stay in memory until the tab closes.
3. There is no `favicon.ico`, which gives one 404 on every visit.
4. The page cannot be read without JavaScript or WebGL.
5. Every file in the repository is published, so `docs/` would be public too.
