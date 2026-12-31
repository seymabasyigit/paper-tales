# Paper Tales

An interactive library of twelve pop-up storybooks. Books stand spine-out on a wooden shelf; pick one and it slides out, turns to show its cover, lands in a meadow and opens into real folding paper scenes, narrated in English with word-by-word highlighting.

Vite · Three.js (WebGL 2) · vanilla JavaScript · Web Audio

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static site in dist/
npm run preview    # serve dist/ locally
npm test           # pop-up kinematics + content, asset, timing and contrast checks
```

Needs Node 20.19 or newer. Opening `dist/index.html` straight from disk will not work, because browsers block module and audio loading over `file://`; use `npm run preview` or any static host.

### Put it on GitHub

The project has about 600 files, and GitHub's web uploader takes 100 at a time, so use GitHub Desktop or the command line:

```bash
git init -b main
git add .
git commit -m "Paper Tales"
git remote add origin https://github.com/<you>/paper-tales.git
git push -u origin main
```

### GitHub Pages

The build uses relative URLs, so it runs from any sub-path. Push to `main`, then in **Settings → Pages** set the source to **GitHub Actions**. `.github/workflows/pages.yml` does the rest.

## How it is organised

| Path | What it holds |
| --- | --- |
| `src/books/<id>.js` | One file per book: title, text, scene composition, cast, environment |
| `src/books/index.js` | Catalogue order and the physical size of each book |
| `src/design/palette.json` | The colour system. CSS variables, 3D scene and illustrations all read this file |
| `src/engine/kinematics.js` | The V-fold maths, free of Three.js |
| `src/engine/book.js` | The book: boards, cloth spine, leaves, cards, ribbon. One progress value drives everything |
| `src/engine/library.js` | Shelf, spines, hover |
| `src/ui/intro.js` | Opening sequence: the logo assembled from its own SVG-masked layers |
| `src/engine/world.js` | Sky, grass, water, props, particles, time of day |
| `src/audio/` | Narration player, recorded page turns, synthesised ambience, optional cloud TTS |
| `src/ui/` | Interface, stamp album, settings, no-WebGL edition (`?flat`) |
| `tools/art/` | The illustration kit and the build that paints every sheet |
| `tools/tts/` | Narration renderer with word timings |
| `public/art/<id>/` | Independent transparent WebP cut-outs. Replace any file to swap in new artwork |

## The paper engineering

Each scene is four die-cut sheets glued across the gutter as 74° V-folds, plus small cut-outs held off the back sheet by parallel-fold spacers. The fold angle is solved in closed form from the angle between the two pages, so a sheet is always moved rigidly: nothing scales, stretches or fades. All sheets share one fold angle, which keeps them parallel, so they cannot pass through each other. `npm test` checks this at 401 page positions in both directions.

`progress` is 0 for a closed book and *n* for spread *n*. Anything between is a half-turned page, and it stays there when the reader lets go.

## Add a book

1. Copy a file in `src/books/`, change the id, text, cast and scenes. Sprite names are the functions in `tools/art/kit.mjs`.
2. Import it in `src/books/index.js` and give it a `body` (thickness, scale).
3. Add its light and dark colours to `src/design/palette.json`.
4. `npm run art -- <id>` paints covers, spine, stamp and scenes (needs Chrome; set `CHROME_PATH` if it is not at `/usr/bin/google-chrome`).
5. `npm run narration` records the narration, or drop in your own `public/audio/<id>-en.mp3` with a matching `.json`.

## Narration

Order of preference: your cloud voice, the bundled recordings, the device voice (Web Speech API).

The bundled files were made offline with Piper; word start times come from the voice model's own phoneme durations. To use a studio voice, point `endpoint` in `src/audio/tts-config.js` at a small server of your own. The expected request and response are described there. Do not put provider keys in this repository.

To re-record: `pip install piper-tts`, download the voice listed in `LICENSES.md`, put it in `voices/` (or set `PIPER_VOICES`), run `npm run narration`.

## Content status

Ten books are new retellings of public-domain classics. *The Little Black Fish* and *The Little Prince* hold original demo stories with their own characters, because the published texts may still be protected depending on the country. Replace them once you have the licences. Details: `LICENSES.md`.

## Accessibility

Keyboard: `Tab` and `Enter` on the shelf; `←` `→` turn, `Home` `End` jump, `Space` play or pause, `R` replay, `B` bookmark, `Esc` back. Reduced motion follows the system and can be set by hand. Text pairs are checked for WCAG AA in `npm test`.
