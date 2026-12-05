<h1>
  <img src="web/favicon.svg" width="48" height="36" alt="" style="vertical-align:middle; margin-right:10px;"/>
  SpriteAnvil
</h1>

[![Deploy to GitHub Pages](https://github.com/aschoelzhorn/spriteanvil/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/aschoelzhorn/spriteanvil/actions/workflows/deploy-pages.yml)
[![License](https://img.shields.io/github/license/aschoelzhorn/spriteanvil)](LICENSE)

**[Live demo → https://aschoelzhorn.github.io/spriteanvil](https://aschoelzhorn.github.io/spriteanvil)**

A browser-based tool for viewing, editing, and exporting pixel-art sprite assets for ESP32/Arduino display projects (LED panels, TFT, OLED).  
No install required — use it instantly in the browser via GitHub Pages, or run it locally in Docker.

![Canvas composer with a sprite scene](docs/screenshot-composer.png)

---

## Quick Start

1. Open the **[live demo](https://aschoelzhorn.github.io/spriteanvil/)**.
2. Drag a `.h` or `.c` file into **Load Data**, or paste its contents and click **Parse**. For an example, download [mario_assets.h](examples/ledpanel/mario_assets.h).
3. Use **Edit** on a sprite to open it in the editor, or use the PNG and header buttons to export it.
4. To arrange a scene, open **Composer**, load the file into its sprite library, and drag sprites onto the canvas.

The top bar links the viewer, editor, and composer; navigating between them opens a new tab to preserve your work.

### Run locally with Docker

```bash
docker compose up
```

Then open **http://localhost:8080** in your browser.

---

## Features

|                   |                                                                                                     |
|-------------------|-----------------------------------------------------------------------------------------------------|
| **Parse**         | Drag & drop or paste `.h` or `.c` files containing RGB565, 1-bit bitmap, or Piskel-style ABGR (`0xAABBGGRR`) C arrays |
| **Tabs**          | **Sprites** and **Fonts** tabs keep the two workflows separate; controls and Export ZIP adapt per tab |
| **Render**        | RGB565 → RGB888 canvas preview with zoom (1–64 px) and optional pixel grid; ABGR `uint32_t` arrays are converted to RGB565 |
| **Pixel inspector** | Hover over any sprite canvas to see pixel coordinates, RGB565 hex value, and decoded RGB colour  |
| **1-bit bitmaps** | Monochrome `unsigned char` XBM/PROGMEM bitmaps rendered with per-sprite **FG** and **BG** color pickers (with transparent-BG toggle) |
| **Transparency**  | Checkerboard pattern or a custom solid colour for transparent pixels (`0xFEFE`; see [32-bit input notes](#transparent-pixels)) |
| **Animation**     | Multi-frame arrays play as live animation — ▶/⏸ toggle + per-animation FPS slider                   |
| **Strip view**    | Animation frames shown as a single side-by-side canvas or as individual canvases                    |
| **Validation**    | Per-sprite ✅/❌ pixel-count check; ⚠️ warning when dimensions are inferred |
| **Multi-file**    | Select or drop multiple `.h` or `.c` files / a whole folder — when sprites are already loaded, choose **Add** or **Replace** |
| **Export ZIP**    | Original source files + per-sprite split `.h` + `.png` preview + root `assets.h`                    |
| **Save PNG**      | Save individual sprites at current zoom or native size; animation cards offer ZIP downloads of their frames |
| **Sprite Editor** | Open a dedicated editor in a new tab, draw with Pen/Eraser/Bucket/Picker, and export clean sprite headers |
| **Canvas Composer** | Arrange sprites as layers on a fixed-size canvas and export a PNG or layout coordinates |
| **Fonts**         | Parse and preview Adafruit GFX font files — glyph charmap + live text preview with colour picker    |
| **Font subsetting** | Subset any loaded font to only the characters you need and download a ready-to-use `.h` file      |

---

## More Screenshots

| Sprites & Zoom | Animation Strip |
|:--------------:|:---------------:|
| ![Sprites view](docs/screenshot-sprites.png) | ![Animation strip](docs/screenshot-animation.gif) |

| BW Icons (1-bit) | Font Charmap & Preview |
|:----------------:|:----------------------:|
| ![BW icons view](docs/screenshot-bw-icons.png) | ![Fonts view](docs/screenshot-fonts.png) |

![Sprite editor](docs/Screenshot-sprite-editor.png)

---

## Supported `.h` and `.c` File Formats

The viewer supports these Arduino/ESP32 asset patterns:

```cpp
// 1. RGB565 colour array — named size companion (case-insensitive)
const unsigned short BLOCK[361] = { … };
const byte BLOCK_SIZE[2] = {19, 19};

// 2. PROGMEM + empty brackets
const uint16_t MARIO_IDLE [] PROGMEM = { … };
const byte MARIO_IDLE_SIZE[2] = {13, 16};

// 3. #define width/height macros (used by TFT_eSPI, OLED libraries)
#define logo_width  240
#define logo_height 240
static const uint16_t logo_bits [] PROGMEM = { … };

// 4. Monochrome 1-bit bitmaps (XBM / u8g2 / Adafruit OLED style)
//    Bits are LSB-first, rows padded to byte boundary
#define icon_width  45
#define icon_height 45
static const unsigned char steam_bits [] PROGMEM = { 0x00, 0xf8, … };

// 5. 32-bit Piskel-style ABGR arrays (0xAABBGGRR)
//    Values above 0xFFFF are converted to RGB565; alpha=0 becomes transparent
const uint32_t mushroom2_data[361] = {
    0xFF0000FF, 0xFF00FF00, 0x00FFFFFF, // ...
};

// 6. Named colour constants resolved automatically
const unsigned short M_RED = 0xF801;
const unsigned short TRANSPARENT = 0xFEFE;

// 7. 2-D frame animation array
const uint16_t _PACMAN_CONST [][25] PROGMEM = {
    { /* frame 0 */ … },
    { /* frame 1 */ … }
};
```

### Size resolution

The parser determines width × height using the first matching strategy:

1. **`_SIZE` byte array** — `const byte MY_SPRITE_SIZE[2] = {w, h};`
2. **`#define` macros** — `#define NAME_width W` / `#define NAME_height H`, matched by prefix (longest first)
3. **image2cpp dimensions** — `const int NAME_width = W;` and `const int NAME_height = H;`, matched by array name
4. **Near-square fallback** — width is rounded from `sqrt(pixel_count)`, and height from `pixel_count / width` (a ⚠️ warning is shown in the validation panel)

### Transparent pixels

`0xFEFE` (or the symbol `TRANSPARENT`) is treated as transparent. The viewer
interprets `uint32_t` values above `0xFFFF` as Piskel-style `0xAABBGGRR`;
alpha=0 in those values becomes transparent. Values at or below `0xFFFF` are
treated directly as RGB565, so `0x00000000` is black rather than transparent.
ARGB (`0xAARRGGBB`) channel order is not auto-detected and may swap red and blue.
Use the **BG** selector to choose how transparent pixels are displayed:

- **Checkerboard** — grey checker pattern (Photoshop-style)
- **Solid color** — fill with any colour (useful for sprites that are hard to see on a checker)

---

## Standalone Sprite Editor

Use **Editor** in the top bar, or click **Edit** on any sprite card/frame to open the editor in a new tab with sprite data preloaded.

The editor is designed for quick pixel-level touchups and header generation:

- **Tool bar above canvas** with Pen, Eraser, Bucket Fill, and Picker
- **Checkerboard transparency background** aligned with the main app rendering (one checker cell per sprite pixel at active zoom)
- **Transparent paint mode** to paint `0xFEFE` directly
- **Smart parser** for pasted C arrays, including named constants, `TRANSPARENT`, and `_SIZE[2]` dimensions
- **Export options**: Generate/copy/download `.h`, plus **Save PNG (zoom)** and **Save PNG (1x)**
- **Header visibility logic**: generated header output stays hidden until generated and is auto-invalidated after edits

---

## Canvas Composer

Open **Canvas Composer** from the viewer or sprite editor. The composer has its own sprite library; load `.h` or `.c` files there using the drop zone or **click to browse**.

1. Set the canvas width and height (1–512 pixels), or choose a size preset.
2. Drag a sprite from the library onto the canvas. Each drop adds a layer on top of existing layers.
3. Select and drag a layer on the canvas, or enter its **X** and **Y** coordinates in the Layers panel. The topmost layer is listed first; use **✕** to remove a layer or **Clear** to remove all layers.
4. Use **Zoom**, **Grid**, **BG**, and **Coords** to adjust the preview.
5. Click **Export PNG** to download the composition at the canvas's native pixel size. With **Transparent background (PNG)** selected, uncovered pixels are transparent; otherwise they use the selected solid background, or black when the preview uses the checkerboard.

**Save Layout** downloads JSON containing the canvas dimensions and each layer's sprite name, position, and dimensions, in top-to-bottom order. It does not contain sprite pixel data and cannot be loaded back into the composer. The composer does not export a C header or reorder layers.

The composer supports RGB565 arrays, Piskel-style ABGR32 arrays, and 1-bit bitmaps; 2-D animation arrays appear as individual frames. Its parser is separate from the viewer's and does not support every viewer format, including array sizes written as expressions such as `[64 * 64]`.

---

## Project Structure

```
spriteanvil/
├── web/
│   ├── index.html       # UI
│   ├── app.js           # Parser, renderer, animation, export
│   ├── styles.css       # Main app styles
│   ├── editor.html      # Standalone sprite editor UI
│   ├── editor.js        # Standalone editor logic (draw, parse, export)
│   ├── editor.css       # Standalone editor styles
│   ├── composer.html    # Canvas composer UI
│   ├── composer.js      # Composer library, layers, and export
│   ├── composer.css     # Composer styles
│   ├── shared.css       # Shared navigation and UI styles
│   ├── share.js         # Shared social links
│   └── theme.*          # Shared light/dark theme
├── Dockerfile           # nginx:alpine serving web/
├── docker-compose.yml   # Port 8080
├── docs/                # Screenshots and social preview
├── tests/               # Node.js regression tests
└── examples/
    ├── ledpanel/
    │   ├── mario_assets.h          # Mario sprites (named constants, PROGMEM)
    │   ├── pacman_assets.h         # Pacman animation (2-D frame array)
    │   └── story_dune_assets.h     # Dune backgrounds (64×64, lowercase _size)
    ├── ARGB/                       # 32-bit example assets
    ├── fonts/
    │   ├── mario_Super_Mario_Bros__24pt7b.h   # GFX font (Super Mario Bros)
    │   └── pacman_hour_font.h                 # GFX font (Pacman hour digits)
    ├── icons/                      # OLED 1-bit monochrome icon sets
    │   ├── icon.h                  # Status bar icons (11×9, shared #define)
    │   ├── icon_big.h
    │   ├── icon_shared.h           # Multi-define: rancilio/gaggia/ecm logos
    │   ├── icon_simple.h
    │   ├── icon_smiley.h
    │   └── icon_winter.h
    └── oled/                       # Color OLED/TFT RGB565 images (TFT_eSPI style)
        ├── icon_ecm_color.h        # 240×240 RGB565, #define macros
        ├── icon_gaggia_color.h     # 216×131 RGB565
        ├── icon_generic_color.h    # 240×240 RGB565
        ├── icon_rancilio_color.h
```

---

## GFX Font Files

The tool also parses Adafruit GFX-compatible font headers. These are the `GFXfont` structs used by the Arduino GFX / Adafruit GFX library:

```cpp
const uint8_t MyFontBitmaps[] PROGMEM = { … };      // packed 1-bit glyph bitmaps

const GFXglyph MyFontGlyphs[] PROGMEM = {
    { bitmapOffset, width, height, xAdvance, xOffset, yOffset },
    …
};

const GFXfont MyFont PROGMEM = {
    (uint8_t *)MyFontBitmaps,
    (GFXglyph *)MyFontGlyphs,
    0x20, 0x7E,   // first, last codepoint
    13            // yAdvance
};
```

Once loaded, each font is shown in the **Fonts** tab with:

- A **font metrics row** — Leading (yAdvance), Baseline offset, and cell height
- A **glyph charmap** — every character baseline-aligned in uniform cells so digits and symbols sit on the same optical baseline
- A **live text preview** — type any string to see it rendered pixel-accurately
- A **colour picker** to change the glyph foreground colour
- A **Subset & Export .h** panel — pick characters to keep (quick-set buttons or free-type), set the C identifier name, and download a minimal `.h` with only the needed glyphs

### Creating & editing GFX fonts

SpriteAnvil is a viewer/exporter — it does not create or edit font glyphs. For that, use one of these dedicated editors:

| Editor | Notes |
|--------|-------|
| [Adafruit GFX Font Customiser](https://tchapi.github.io/Adafruit-GFX-Font-Customiser/) | Convert TTF/OTF to GFX font, adjust glyphs |
| [gfxfont editor](https://gfxfont.netlify.app/) | Online glyph editor, import/export .h |
| [gfx-fe](https://arnoson.github.io/gfx-fe/) | Feature-rich editor — **Chromium-based browser only** |

### Font subsetting

The **Subset & Export .h** panel (collapsed by default under each font card) lets you trim a font down to save flash memory on the microcontroller:

1. Click a quick-set button (**Digits**, **+ colon**, **+ date**, **Uppercase**, **Lowercase**, **Printable**, **Full font**) or type any characters into the input
2. The glyph count updates live — gaps in the codepoint range are kept as zero-size spacers (fully GFX-compatible)
3. Set the C identifier name (default: `FontName_sub`)
4. Click **⬇ Download .h** — the file contains packed `Bitmaps[]`, `Glyphs[]`, and the `GFXfont` struct, ready to `#include`

---

## Export ZIP Layout

```
assets.zip
├── assets.h                    # Root include (original source files)
├── <original_filename>.h       # Original source file(s), unchanged
└── sprites/
    ├── block.h                 # Per-sprite header (preserves PROGMEM, type, SIZE)
    ├── block.png               # PNG preview at current zoom
    ├── mario_idle.h
    ├── mario_idle.png
    └── …
```

Split `.h` files preserve the original declaration style — `uint16_t` vs `unsigned short`, `PROGMEM` attribute, and the `_SIZE` companion array.

---

## Controls Reference

| Control                      | Description                                                 |
|------------------------------|-------------------------------------------------------------|
| Drag & drop / click dropzone | Load one or more `.h` or `.c` files, or drop an entire folder — matching files are collected recursively |
| **Sprites** / **Fonts** tab  | Switch between the two views; tab labels show loaded counts |
| *Sprites tab* drop prompt    | When sprites are already loaded, choose **Add** or **Replace**; same-named fonts are replaced |
| *Fonts tab* drop             | Same-named fonts auto-replaced; new fonts added; any sprites in the file are added silently |
| Paste + **Parse** button     | Parse code pasted into the text area                        |
| **Zoom** slider *(Sprites)*  | 1–64 px per pixel — independent from font zoom              |
| **Zoom** slider *(Fonts)*    | 1–64 px per pixel — independent from sprite zoom            |
| **Grid** checkbox            | Pixel grid overlay (auto-hidden below 4 px zoom)            |
| **Frames as strip** checkbox | Show animation frames in one canvas or individually         |
| **BG** selector *(Sprites)*  | Checkerboard or solid colour for transparent sprite pixels  |
| **BG** selector *(Fonts)*    | Checkerboard or solid colour for font preview canvases      |
| ▶ / **⏸** button             | Play / pause animation per sprite group                     |
| **FPS** slider               | Animation speed 1–30 fps per sprite group                   |
| **Export ZIP**               | Download everything as a ZIP archive                        |
| **PNG N×** / **PNG 1×** buttons | Save a single sprite at current zoom or native size; animation cards offer ZIP downloads of all frames |
| Hover over sprite canvas    | Pixel inspector tooltip: coordinates, `0xRRRR` hex, `rgb(r,g,b)` and colour swatch              |
| **FG** / **BG** color pickers | Per 1-bit sprite: set foreground (bit=1) and background (bit=0) colours; **Transp. BG** checkbox makes background pixels transparent |
| Font colour picker           | Change the glyph foreground colour for a loaded font        |
| Font text input              | Type preview text to render the font at current zoom        |
| **Subset & Export .h**       | Trim font to selected characters; download minimal `.h` file |

---

## Deployment, Sharing & Privacy

Pushes to `main` automatically deploy the `web/` directory through the
[GitHub Pages workflow](.github/workflows/deploy-pages.yml). Check the
[Actions runs](https://github.com/aschoelzhorn/spriteanvil/actions/workflows/deploy-pages.yml)
for deployment status. If an update is not visible after a successful deployment,
try a hard refresh. Only committed and pushed files are deployed.

The total-visits counter on the viewer uses [Hits Counter](https://hitscounter.dev/).
It counts requests, not unique visitors; reloads, local copies, browser caching,
and content blockers can affect the count. It requires the visitor's browser
to connect to the third-party service.

The shared top bar provides navigation, theme selection, and a **Share** menu on
all three pages. The theme choice is saved in the browser and shared between tools.
The share buttons link to the GitHub repository and open social sites only when
clicked. Pinterest uses the composer screenshot as the image for the pin. The X,
Reddit, WhatsApp and Pinterest icons are from [Simple Icons](https://simpleicons.org/)
(CC0).

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

Run the regression tests with `node --test` (Node.js 18 or newer).

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request
