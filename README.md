# The Grand Hotel, Taipei · 圓山大飯店

[**Walk uphill from the gate**](https://yuanshan-in-miniature.chjzzzz.chatgpt.site/#gate)  ·  [**Watch the 28-second film**](media/Grand-Hotel-Taipei-28s.mp4?raw=true)  ·  [**Step into the lobby**](https://yuanshan-in-miniature.chjzzzz.chatgpt.site/#lobby)

[![Watch the 28-second walkthrough. An aerial view of the Grand Hotel and its gardens on Yuanshan.](media/exterior.jpg)](media/Grand-Hotel-Taipei-28s.mp4?raw=true)

Start beneath the ceremonial gate and follow the curved driveway up Yuanshan. At the entrance, turn around to see Taipei 101 across the city. Inside, walk under the painted lobby ceiling, visit Yuan Yuan, or take the lift to the guest floor.

[![The view from the front doors toward Taipei 101 at dusk](media/skyline.jpg)](https://yuanshan-in-miniature.chjzzzz.chatgpt.site/#entrance)

## Inside the tour

| [Ceremonial gate](https://yuanshan-in-miniature.chjzzzz.chatgpt.site/#gate) | [Balconies above the driveway](https://yuanshan-in-miniature.chjzzzz.chatgpt.site/#exterior) |
| --- | --- |
| ![Looking uphill through the entrance gate](media/gate.jpg) | ![Recessed balconies wrap around the corner](media/corner.jpg) |
| [**Grand lobby**](https://yuanshan-in-miniature.chjzzzz.chatgpt.site/#lobby) | [**Horizon twin**](https://yuanshan-in-miniature.chjzzzz.chatgpt.site/#twin) |
| ![Red carpet leading to the grand staircase](media/lobby.jpg) | ![Twin beds facing a balcony and the city](media/twin.jpg) |
| [**Yuan Yuan**](https://yuanshan-in-miniature.chjzzzz.chatgpt.site/#dining) | [**Corner suite bathroom**](https://yuanshan-in-miniature.chjzzzz.chatgpt.site/#suite-bath) |
| ![Tea and dim sum in the dining room](media/dining.jpg) | ![Double vanity, soaking tub and shower](media/bathroom.jpg) |

Drag to look around. Tap the floor to walk, use the on-screen arrows, or move with WASD. Switch between daylight and dusk with the sun or moon button. Try the [windowless Economy double](https://yuanshan-in-miniature.chjzzzz.chatgpt.site/#economy) to see how it differs from the balcony rooms.

## Run locally

Serve the static files from the repository root with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [localhost:8000](http://localhost:8000/#gate) in a modern browser. The tour bundles Three.js and its meshes, so it runs without an install or build. The MP4 and README stills are separate from the interactive scene.

## Project files

- [dist/tour.mjs](dist/tour.mjs) builds the scene and handles movement, collisions and navigation.
- [dist/lighting.mjs](dist/lighting.mjs) handles the WebGL lighting and mirror passes. The tour also includes a software renderer for browsers without WebGL 2.
- [dist/baths.mjs](dist/baths.mjs) and [dist/porcelain.mjs](dist/porcelain.mjs) model the three en suites and their fixtures.
- [models/](models/) contains the Blender generators for the guardian lions, lanterns and roof tiles. The packed meshes are checked into `dist/` and decoded with `DecompressionStream`.
- [media/](media/) contains the 1920 × 1080 film at 24 fps and stills from the same walkthrough.

<details>
<summary>Rebuild a Blender asset</summary>

With Blender on your PATH and a writable `/tmp`, run these commands from the repository root. Replace `guardian` with `eave` or `lantern` to rebuild the other assets.

```sh
blender -b --factory-startup -P models/guardian.py
blender -b /tmp/guardian.blend -t 2 -P models/pack.py -- guardian
```

The packer writes `dist/guardian-mesh.mjs` with indexed geometry and baked vertex occlusion.

</details>

## References and credits

This independent 3D interpretation uses [The Grand Hotel Taipei](https://www.grand-hotel.org/EN/official/main.aspx?gh=TP) as its architectural reference. Room layouts, slopes, planting, and the position of Taipei 101 are approximate.

[Road geometry](dist/roads.mjs) © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Elevation estimates draw on [Taiwan Ministry of the Interior terrain data](https://data.gov.tw/dataset/35430) via [OsmHackTW](https://github.com/OsmHackTW/terrain-rgb).

[Three.js](https://threejs.org/) is included under its [MIT license](dist/LICENSE).
