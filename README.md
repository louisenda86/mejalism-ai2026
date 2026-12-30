# mejalism-ai2026

MEJALISM CORP 2026, an interactive website that sums up AI in 2026: two moving 3D scenes in three.js, a timeline of the year, benchmark charts, and the future of open-weight models.

**Live site: https://louisenda86.github.io/mejalism-ai2026/**

![AI in 2026](img/link.jpg)
![Open weights](img/open.jpg)

## Run it

There is no build step and nothing to install. The page uses JavaScript modules, so it needs a web server. Opening `index.html` straight from disk will not work.

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000. It needs a browser with WebGL 2. All paths are relative, so it also runs from a subfolder, such as a GitHub Pages project site.

## Controls

| Input | What it does |
|---|---|
| Drag a scene | Look around |
| Double-click | Look straight again |
| Click | Beat the heart, skip a month, shake the lattice |
| ← → | Change scene |
| Space | Pause |
| M | Sound |
| R | Record a video |
| H | Hide the controls |

## Recording

The record button makes an MP4 in 1080p or 4K, at 30 or 60 frames a second, with or without sound.

- **The loop** is the full 30 seconds, from the camera angle on screen.
- **My take** records up to a minute of what you do: drags, presses and stirring.

A take is stored as movements, not pictures. Each frame is then drawn again at full size, so a slow computer takes longer but never drops a frame. Nothing is uploaded. It needs a browser with WebCodecs: a current Chrome, Edge or Safari. Some browsers cannot write 4K, and the panel says so.

## Where things are

| Path | Contents |
|---|---|
| `js/facts.js` | Every fact on the page, with its source |
| `js/main.js` | The player: loading, pointer and keys, the frame loop, takes |
| `js/scene-link.js`, `js/scene-open.js` | The two scenes |
| `js/film.js` | Glow, grain and film look, and the conversion to video colour |
| `js/record.js`, `js/reel.js` | The MP4 maker and its panel |
| `js/audio.js` | Music and sounds, live and for video |
| `js/page.js`, `js/field.js` | The text sections and the dotted background |

## About the facts

They were checked on 29 December 2026. Anthropic's own pages were read in full. The rest, including the benchmark scores, came from search extracts, and the page marks which is which. Check an extract against its source before you quote it.

## Credits

- Music: [Lofi Study](https://pixabay.com/music/beats-lofi-study-112191/) and [Good Night](https://pixabay.com/music/beats-good-night-lofi-cozy-chill-music-160166/) by FASSounds, from Pixabay, slowed down. Sound effects from Pixabay. Both are under the [Pixabay Content License](https://pixabay.com/service/license-summary/).
- Figures: shaped from the MakeHuman base mesh (CC0).
- [three.js](https://threejs.org/) and [mp4-muxer](https://github.com/Vanilagy/mp4-muxer) (MIT, licences in `vendor/`).
- Fonts: Jacquard 24 and Hanken Grotesk (SIL Open Font License, in `fonts/licenses/`).
