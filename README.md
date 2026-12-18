# Lumen backgrounds

The catalog of backgrounds for the Lumen app. Installed Lumen apps download new backgrounds from here by themselves
(at start and every 30 minutes) and show a "New backgrounds" window. No new app version is needed.

A background is a **data pack**, not code: a folder with image layers, a GLSL shader (a GPU effect, like Lumen's built-in backgrounds)
and `scene.json` (name, sliders, colours). Lumen's built-in engine draws it, so packs may be downloaded by every Lumen build,
including the Mac App Store one. **Everything in this catalog is written in English.**

## Add a release

A release is a folder with an `about.md` file and the background folders inside:

```
christmas-ornaments/
  about.md
  ornaments/      (scene.json, scene.frag, preview.jpg …)
```

`about.md`:

```
# Christmas Ornaments
Category: Christmas
Date: 2026-12-24

The update text Lumen shows in the "New backgrounds" window. Any number of paragraphs.
```

- **Title** (the `#` line) — the heading of the update window.
- **Category** — a button in Lumen's catalog; pressing it shows only its backgrounds. `Christmas` and `Easter` go into Lumen's ready-made collections.
- **Date** — the release appears for everyone on this day, by itself. Without a date — at once. So you can upload three weekly releases in advance.
- Background folder names must be unique in the whole catalog. Folder names: latin letters, digits, `-`, `_`.

### Upload

1. Open https://github.com/MatveiKow4eg/lumen-backgrounds
2. Click **Add file** → **Upload files**.
3. Drag the **whole release folder** in.
4. Click **Commit changes**.
5. In about a minute the **Backgrounds catalog** workflow (the **Actions** tab) checks the packs and rebuilds `index.json`. A broken pack is left out; the reason is in the workflow log.

To change a background, upload files with the same names into the same folder. To remove one, delete its folder.

A single background without a release (a pack folder at the top level) also works; it shows up as "New backgrounds".

## Pack format

```
ornaments/
  scene.json     description
  scene.frag     shader (GLSL ES 1.0)
  preview.jpg    640×360 cover for the update window (optional)
  layer.webp …   images: png, jpg, webp, up to 8 MB each
```

### scene.json

```json
{
  "format": 1,
  "id": "christmas-ornaments",
  "name": "Christmas Ornaments",
  "cat": "symbol",
  "loop": 20,
  "shader": "scene.frag",
  "preview": "preview.jpg",
  "textures": { "far": "far.webp", "pattern": { "file": "pattern.png", "wrap": "repeat" } },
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

- `id` — unique, latin letters. `christmas-…` also goes into the Christmas collection, `easter-…` into Easter.
- `cat` — Lumen section: `light`, `symbol`, `word`, `nature`, `abstract`, `particles`.
- `loop` — length of the seamless loop in seconds.
- `params` — sliders (`min`, `max`, `step`) and switches (`"type": "select"` with `options`). Keep them few.
- `colors` — `role: c1 | c2 | bg` follows Lumen's palettes and colour picker; `fixed: true` never changes. "Original colours" = the `default` values.
- `text` (optional, Lumen 1.9+) — the words and place the background suggests for Lumen's text over the background: `{"title", "subtitle", "x", "y"}`, `x`/`y` from 0 to 1. The text is off until the operator turns it on.

### Shader

Lumen declares for the shader:

| Name | What it is |
|---|---|
| `R` | canvas size in pixels |
| `T` | time inside the loop, 0 … `LOOP` |
| `LOOP`, `TAU` | loop length; 2π |
| `C1`, `C2`, `BG` | current palette colours |
| `p_<key>` | a slider or switch value (`float`) |
| `c_<key>` | a colour from `colors` (`vec3`, 0…1) |
| `tex_<name>`, `texsize_<name>` | an image from `textures` and its size in pixels |
| `h21`, `noise`, `fbm`, `box`, `vor`, `spec` | helpers shared with the built-in backgrounds |
| `LUMEN_GL2` | defined with WebGL2 (images have mip levels, `wrap: repeat` works) |

- Image coordinates: (0,0) is the top-left corner. Screen, top-down: `vec2(gl_FragCoord.x, R.y-gl_FragCoord.y)/R`.
- For a seamless loop every motion makes whole turns: `sin(TAU*k*T/LOOP)` with a whole number `k`.
- Speed, brightness, film look, transitions, tempo, NDI and MP4 export are added by Lumen.

Examples: `christmas-ornaments/ornaments` (one colour, layout switch), `magi` (paper layers, stars, light), `knit-stars` (knitted wool: yarn map + relief).

JavaScript scenes (`.js`) are never downloaded from here: they are code, not data.
