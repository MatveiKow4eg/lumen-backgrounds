# AGENTS.md — Lumen backgrounds catalog

Instructions for Codex (and any coding agent) working in this repository.

## What this repository is

The public catalog of backgrounds for **Lumen**, a worship-backgrounds desktop app (Windows, macOS; later Mac App Store and Microsoft Store).
Installed Lumen apps read `index.json` from this repository's `main` branch (via `raw.githubusercontent.com`) at start and every 30 minutes,
download new or changed packs (checked by sha256) and show a **"New backgrounds"** window with the release title, text and cover.
No new app version is needed for new backgrounds.

The app itself lives in a separate **private** repository (`vahtrasjoel399-web/lumen`). Do not change the app from here.
Do not touch Vercel or any website.

## Hard rules

1. **Everything here is in English**: background names, layout/switch option labels, slider labels, colour labels, release titles and texts (`about.md`), categories, cover text, README.
2. **Backgrounds are data, not code.** A background is a folder: `scene.json` + one GLSL fragment shader + images (png/jpg/webp) + `preview.jpg`. Never add JavaScript scenes (`.js`) here: Lumen never downloads code (App Store rules).
3. **Few settings.** One switch for layout variants (if any) and 1–3 sliders. Do not add a slider for speed or brightness — Lumen has global speed, brightness, film look and transitions.
4. **One user colour.** Prefer a single colour with `"role": "c1"`; derive the dark ground and tones from it in the shader. Extra colours that must not change get `"fixed": true`.
5. **Seamless loop.** Every motion completes whole cycles within `loop` seconds: use `sin(TAU*k*T/LOOP)` with an integer `k`, and scroll by whole pattern periods per loop.
6. **Quality bar.** Full 1920×1080 composition, high-end church-media look (think churchmediadrop.com motion loops). Leave the centre calm enough for lyrics. No plain flat text-on-colour.
7. **Names:** folder names and file names use latin letters, digits, `-`, `_`, `.` only. Pack folder names must be unique across the whole catalog. `id` must be unique.
8. **Size:** each file ≤ 8 MB; keep a whole pack small (ideally < 2 MB). Prefer procedural shaders; use images only when needed (webp with alpha for layers, png for exact data maps, jpg for photos).
9. Never edit `index.json` by hand — the **Backgrounds catalog** workflow rebuilds it on every push.

## Layout of the repository

```
<release>/                 a release ("drop"): appears in Lumen as one update
  about.md                 title, category, date, update text
  <pack>/                  a background in that release
    scene.json
    scene.frag
    preview.jpg            640×360 cover (title art) shown in the update window
    *.webp|png|jpg         optional images
<pack>/                    a background without a release (shown as "New backgrounds")
.github/scripts/bg-index.js   validates packs, writes index.json (v3)
.github/workflows/catalog.yml runs bg-index.js on push and commits index.json
```

Current content: `christmas-ornaments/ornaments` (release "Christmas Ornaments"), `magi` (The Magi), `knit-stars` (Knit Stars).

### about.md

```
# Christmas Ornaments
Category: Christmas
Date: 2026-12-24

Update text shown in Lumen's "New backgrounds" window. Paragraphs separated by a blank line.
```

- The `#` line is the window title.
- `Category:` becomes a category button in Lumen; `Christmas` and `Easter` join Lumen's built-in collections.
- `Date:` (YYYY-MM-DD) — the release is hidden and not downloaded until that local date; omit it to publish at once. This allows uploading weekly releases in advance.
- To add a background to an existing release, add a new pack folder inside that release folder. Note: Lumen shows the update window once per release id (folder name); for a new announcement, make a new release folder (e.g. `christmas-ornaments-2`).

### scene.json

```json
{
  "format": 1,
  "id": "christmas-ornaments",
  "name": "Christmas Ornaments",
  "cat": "symbol",
  "collections": ["xmas"],
  "loop": 20,
  "shader": "scene.frag",
  "preview": "preview.jpg",
  "textures": {
    "far": "far.webp",
    "pattern": { "file": "pattern.png", "wrap": "repeat" }
  },
  "params": [
    { "key": "variant", "name": "Layout", "type": "select", "options": [[1, "Badge"], [2, "Banner"]], "default": 1 },
    { "key": "size", "name": "Pattern size", "min": 0.7, "max": 1.5, "step": 0.01, "default": 1 }
  ],
  "colors": [
    { "key": "ornColor", "name": "Colour", "default": "#c8161c", "role": "c1" },
    { "key": "goldColor", "name": "Gold", "default": "#e9c98c", "fixed": true }
  ]
}
```

- `cat`: one of `light`, `symbol`, `word`, `nature`, `abstract`, `particles`.
- `collections`: `["xmas"]` or `["easter"]` (ids starting with `christmas-` / `easter-` are added automatically).
- `params`: sliders (`min`, `max`, `step`, `default`) or a switch (`"type": "select"`, `options: [[number, "label"], …]`). Keys: `^\w+$`.
- `colors`: `role` is `c1`, `c2` or `bg` (follows Lumen's palettes and colour picker); `fixed: true` never changes. The defaults form the "Original colours" palette.
- `text` (optional, Lumen 1.9+): the words and place the background suggests for Lumen's "Text over the background": `{"title": "O HOLY NIGHT", "subtitle": "Christ is born", "x": 0.5, "y": 0.44}` (`x`, `y` = centre of the text, 0–1 of the screen). Lumen shows it as a quick button; text stays off until the operator turns it on. Never draw words into the shader or the art itself.

### The shader (GLSL ES 1.0, fragment only)

Lumen prepends a header, so do **not** declare these yourself:

| Name | Meaning |
|---|---|
| `R` (`vec2`) | canvas size in pixels |
| `T` (`float`) | time inside the loop, `0 … LOOP` |
| `LOOP`, `TAU` | loop length (seconds), 2π |
| `C1`, `C2`, `BG` (`vec3`) | current palette colours |
| `P` (`vec4`) | unused by packs |
| `p_<key>` (`float`) | every slider / switch value from `params` |
| `c_<key>` (`vec3`, 0…1) | every colour from `colors` |
| `tex_<name>` (`sampler2D`), `texsize_<name>` (`vec2`) | images from `textures` and their pixel size |
| `h21`, `noise`, `fbm`, `box`, `vor`, `spec`, `lit` | helper functions |
| `LUMEN_GL2` | defined when WebGL2 is available (mipmaps, `wrap: repeat`, `texture2D(s, uv, bias)` blur) |

- Write `void main(){ … gl_FragColor = vec4(col, 1.); }`.
- Work in a 1920×1080 scene space, y down: `vec2 p = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y) / R * vec2(1920., 1080.);`
- Image coordinates: `(0,0)` is the top-left of the image. Without `LUMEN_GL2`, wrap repeating textures yourself with `fract()`.
- Keep it fast: it runs every frame at up to 4K on ordinary church PCs. Avoid loops over more than ~50 items per pixel.
- Lumen adds its own film look (bloom, grain, vignette), speed, brightness, crossfades, tempo pulse, NDI output and MP4 export on top.

Examples to copy from: `christmas-ornaments/ornaments/scene.frag` (procedural pattern, one colour, layout switch),
`magi/scene.frag` (paper layers from images + live light, stars, parallax), `knit-stars/scene.frag` (yarn index/relief maps, live recolouring).

## How to make a new background

1. Create the pack folder (inside a release folder if it belongs to a release) with `scene.json` and `scene.frag`.
2. Make `preview.jpg` (640×360): the background itself with the title in a beautiful festive font (free OFL fonts only, e.g. from `@fontsource/*`), like `christmas-ornaments/ornaments/preview.jpg`.
3. Validate: `node .github/scripts/bg-index.js` — it must list your pack and print no "Left out of the catalog" lines.
4. Test in the real app before publishing: copy the pack folder into the Lumen user folder
   (Windows `%APPDATA%\Lumen\backgrounds\`, macOS `~/Library/Application Support/Lumen/backgrounds/`).
   Lumen picks it up at once (section **"New backgrounds"**). Check every layout, the sliders, a few colours in the Colour tab, and that the loop has no jump at 20 s.
   Remove the test copy afterwards (otherwise it overrides the catalog version).
5. Commit and push to `main`. Do not commit `index.json` changes by hand; the workflow does it. Check the **Actions** tab: "Backgrounds catalog" must be green.

## Do not

- Do not publish (push to `main`) without the owner's approval of the look (send screenshots / a short clip first).
- Do not rename or delete released packs or release folders casually: Lumen removes backgrounds that disappear from the catalog.
- Do not use copyrighted characters, logos, other companies' artwork or non-free fonts.
