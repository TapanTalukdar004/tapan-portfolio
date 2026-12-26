# Baseline, 26 December 2026

Taken from commit `a3a1a59`. Every site file on https://tapan-portfolio-rouge.vercel.app was byte-identical to that commit.
Later phases are compared with these numbers and pictures.

## Downloads (live site, real transfer sizes)

| Moment | Total | Requests |
|---|---|---|
| Main screen usable | 6.58 MB | 46 |
| 60 s, phone size 390x844 | 54.32 MB | 64 |
| 60 s, 1440x900 | 30.88 MB | 56 (9 of 17 films had arrived; the test machine was busy drawing) |

| Type | Main screen usable | Everything loaded | Files |
|---|---|---|---|
| Face films | 0 | 47.70 MB | 17 |
| JSON | 5.31 MB | 5.31 MB | 5 |
| Pictures | 0.98 MB | 0.98 MB | 31 |
| JavaScript | 0.17 MB | 0.21 MB | 5, then 6 |
| HTML | 0.06 MB | 0.06 MB | 1 |
| Fonts | 0.05 MB | 0.05 MB | 2 |
| CSS | 0.02 MB | 0.02 MB | 2 |

One request in each run is a missing `favicon.ico` (404).

## What each inner page adds

| Page | MB | Requests | Page | MB | Requests |
|---|---|---|---|---|---|
| skills | 0.04 | 1 | nielit | 0.07 | 5 |
| btech | 1.12 | 12 | motion | 0.04 | 1 |
| xii | 1.08 | 11 | krishi | 2.87 | 47 |
| x | 1.12 | 12 | tripne | 3.46 | 23 |
| ruh | 0.07 | 64, **61 of them 404** | safety | 0.16 | 3 |
| iocl | 0.61 | 7 | attend | 0.23 | 3 |

Each figure includes `pages.js` (38 KB), which all pages share.

## Lighthouse 13.9.1, mobile, live site

| | Run 1 | Run 2 | Run 3 | Median |
|---|---|---|---|---|
| Performance score | 58 | 58 | 58 | 58 |
| Largest Contentful Paint | 1.94 s | 1.97 s | 2.01 s | 1.97 s |
| Total blocking time | 167.1 s | 166.8 s | 166.2 s | 166.8 s |
| Layout shift | 0 | 0 | 0 | 0 |
| Speed Index | 14.67 s | 14.94 s | 14.78 s | 14.78 s |

Accessibility 100, best practices 96, SEO 100.

Read these with care:
- **Blocking time is not real.** This machine has no graphics card, so the processor emulated one. Script itself took about 3.2 s of the 177 s of main-thread work.
- **The LCP number flatters the site.** The element measured is the "Loading ... MB" label, not the main screen.
- All three runs hit Lighthouse's time limit, because the films never stopped downloading.

Script cost without drawing, on a phone-size screen with the CPU slowed four times: 830 ms of blocking while loading (longest task 537 ms), and no task over 50 ms during a swipe.

## Films per minute

12 simulated minutes of watching: 5.25 films a minute on average, all different within each minute.
That is 15.2 MB a minute as MP4 (highest 19.0) or 10.2 MB as WebM (highest 12.5).

## Pictures

`screens/` has 90 pictures: six cards, and the top and middle of all twelve pages, at 1440x900, 768x1024 and 390x844.
They are WebP copies for looking at. For an exact comparison, run `shots.js` on this commit and on the new one, then `diff.js`.

Films are blocked while the pictures are taken, so no visitor and no film-driven eye movement appears in them.
Two runs of the same code were compared. All 18 card pictures matched. 9 of the 72 page pictures (nielit, tripne, ruh) differed in at most 0.143% of their pixels, so a comparison needs a limit slightly above that.

## Run it again

```bash
npx serve . -l 8000 -L
```

```bash
node docs/baseline/scripts/shots.js http://localhost:8000/ out 1440 900 cards
```

The scripts need `playwright`; `diff.js` also needs `pngjs` and `pixelmatch`.
