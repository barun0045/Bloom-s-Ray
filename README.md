# Blossom Point-Lines Studio


A live, procedurally generated **WebGL point-cloud botanical studio** — five flowers
drawn entirely in code as tens of thousands of points, gossamer filaments and
background thread lines.

Flowers: **Peony · Sakura · Wisteria · Orchid · Ranunculus**

Every flower is generated from a deterministic seed (same seed → same bloom), animated
by a vertex shader: a staggered "unfurl" from bulb to full bloom, a slow breathing
sway, drifting point motion and waving petal hairs.

![Orchid preview](.shots/shot-orchid.png)

## Requirements

- A browser with **WebGL** enabled (Chrome, Edge, Firefox or Safari).
- No build step and no dependencies — the whole studio is one self-contained file.

## Run it

**Option A — VS Code (Live Server)**
1. Open this folder in VS Code.
2. Right-click `index.html` → **Open with Live Server** (or press **Go Live** in the status bar).
3. Your browser opens at `http://127.0.0.1:5500`.

> Do **not** press the ▷ Run / `Ctrl+Alt+N` button — that is Code Runner, which cannot run
> HTML and shows "code language not supported". Live Server is the correct button.

**Option B — any static server**
```bash
python -m http.server 5500
# then open http://127.0.0.1:5500
```

Opening `index.html` directly as a `file://` URL also works because everything is
self-contained in one file.

## Controls

| Input | Action |
| --- | --- |
| Bottom pills | Switch flower |
| `←` `→` / `↑` `↓` | Previous / next flower |
| `1` – `5` | Jump to flower |
| Drag | Orbit the camera |
| Scroll / pinch | Zoom |
| `Space` | Pause / resume the animation |
| Click / any key (during intro) | Skip the intro splash |

A short animated intro (title, glow and drifting sparks) plays on every page load,
then fades away to reveal the first bloom unfurling. It also honours
`prefers-reduced-motion`.

Each switch plays a short close → swap → unfurl transition (about 1.6 s), so the
blossom visibly reopens when you change species.

## Files

```
index.html      the whole studio (UI + shaders + 5 procedural flower builders)
refs/           reference photographs: peony, sakura, wisteria, orchid, ranunculus
.shots/         rendered previews of each species
.check.mjs      optional headless-browser check: screenshots + JS/NaN checks
```

## How it works

- **Geometry** — parametric petal surfaces, stems, leaves, buds, stamens and
  background connection lines are sampled into four CPU arrays: `PTS` (points),
  `HAIR` (petal cilia), `FIL` (stamen filaments) and `CONN` (background threads).
- **Determinism** — `seedRng(20261205)` is reset before each flower is built, so a
  species always produces the same bloom.
- **Animation** — all motion happens in the vertex shader. `uBloom` (0 → 1) drives
  the staggered unfurl with per-point delay based on height, radius and seed;
  `uT` drives breathing sway, point drift and hair wave. `uR` is the orbit camera.
- **Rendering** — an opaque `POINTS` pass draws the flower, then blended `LINES`
  passes add the background threads, stamen filaments and petal hairs.

## Adding your own species

1. Write a `buildXScene()` that fills the shared scene buffers with `put(PTS|HAIR|FIL|CONN, ...)`.
2. Register it in `FLOWER_META` with `{ label, camW, camY, spanY, spanX, build }`.
3. Add a `<button class="pill" data-flower="x">X</button>` to the nav.

Helpers available: `addStem`, `addLeaf`, `petalSurface` + `emitPetal` (parametric
petal), `addFilaments` (stamens), `addBud`, `addConnections` (background threads).

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Black screen | Make sure JavaScript is enabled and hardware acceleration / WebGL is on; check the browser console. |
| "code language not supported" | You used Code Runner. Use Live Server or a static server instead. |
| Animation looks frozen | Press `Space` to unpause, or click another flower to replay the unfurl. |
| Different random flower each load | Shouldn't happen — geometry is seeded. A different result means the seed or a builder was edited. |



Made by : Barun

