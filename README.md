<h1 align="center">Image Open Tilt</h1>

<p align="center">A compact image viewer that opens with an iPadOS-style zoom, 3D tilt, and organic bend.</p>

<div align="center">

[![HTML5](https://img.shields.io/badge/HTML5-orange?logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-blue?logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-yellow?logo=javascript&logoColor=222)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

</div>

## Features

- Click the thumbnail to zoom the image open with a 3D forward dip.
- A canvas-based bend warps the image edges during opening and closing.
- Click the open image again to close it.
- Close the open image by clicking outside it or pressing Escape.
- Responsive centered stage with a pure-black page and rounded dark container.
- No build step, package installation, or external library required.

## Tech Stack

- HTML5
- CSS3
- JavaScript
- Canvas 2D

## Project Setup

1. Open the `Image Open Tilt` project folder.
2. Open `index.html` in a modern web browser.
3. Click the thumbnail to open the image, then click it again to close.

The reference image is embedded in `index.html`, so the demo works offline.

## Integration Guide

Include the stylesheet and script, then keep the component structure and class names used by the animation:

```html
<link rel="stylesheet" href="style.css">

<div class="pv1u">
  <button type="button" class="pv28" id="pv28" aria-expanded="false" aria-label="Open image">
    <img class="pv2i" alt="" src="path/to/your-image.jpg">
    <canvas class="pv1g" aria-hidden="true"></canvas>
  </button>
</div>

<script src="script.js"></script>
```

Place `.pv1u` inside a positioned area with enough room for the image at its open size. The standalone page uses `.component-shell` as the centered `#141414` container. Replace the example image path with your image; the included demo uses an embedded copy of the reference image.

## Customization

Edit the CSS variables in `style.css` to tune the component:

- `--pvf` sets the 3D perspective.
- `--pv1i` and `--pv1h` set the image's open width and height.
- `--pvb` sets its closed scale.
- `--pv13` and `--pvw` set the open duration and easing.
- `--pvv` and `--pvl` set the close duration and easing.
- `--pv29` sets the 3D depth of the opening and closing animation.
- `--pv1j` and `--pv1k` set the X- and Y-axis tilt angles.
- `--pv27`, `--pv12`, and `--pvu` set the bend strength, duration, and easing.
- `--pro-surface-shadow` controls the image shadow.
- `.component-shell` controls the stage size, background, and border radius.

The `.pv28.is-open`, `.pv28.is-closing`, and `.pv28.is-bending` states are managed by `script.js`; keep the `.pv28`, `.pv2i`, and `.pv1g` classes and the `pv28` element ID when integrating.

<div align="center">

<h2 align="center">Author</h2>

<p align="center"><strong>RAHUL DE</strong></p>

<h2 align="center">License</h2>

<p align="center"><a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="License: MIT"></a></p>

<p align="center"><strong>Created with ❤️ by RAHUL DE</strong></p>

</div>
