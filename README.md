# The Grand Hotel, Taipei · 圓山大飯店

[**Explore the 3D tour**](https://yuanshan-in-miniature.chjzzzz.chatgpt.site/#gate) · [**Watch the 28-second film**](media/Grand-Hotel-Taipei-28s.mp4?raw=true) · [**Step into the lobby**](https://yuanshan-in-miniature.chjzzzz.chatgpt.site/#lobby) · [**See real photos**](https://commons.wikimedia.org/wiki/Category:Grand_Hotel_Taipei)

[![Watch the film. The Grand Hotel’s golden roof and red balconies rise above the gardens on Yuanshan.](media/exterior.jpg?v=2)](media/Grand-Hotel-Taipei-28s.mp4?raw=true)

Soong Mei-ling, known as Madame Chiang, [founded the Grand Hotel in 1952](https://www.grand-hotel.org/EN/official/about.aspx?gh=TP) on Yuanshan, overlooking Taipei’s Keelung River. Architect Yang Cho-cheng took inspiration from the Hall of Supreme Harmony in Beijing’s Forbidden City, bringing Chinese palace architecture to a 14-story hotel. At 87 meters, the main building was [Taiwan’s tallest building from 1973 to 1981](https://www.taipeitimes.com/News/feat/archives/2024/03/28/2003815572).

*Source — David Frazier, [“Taiwan’s foundational building boom”](https://www.taipeitimes.com/News/feat/archives/2024/03/28/2003815572), Taipei Times, March 28, 2024, “Chinese Designs” section.*

## From the front doors

[![Daylight view over a stone guardian lion’s shoulder toward Taipei 101, with the ceremonial gate below and mountains beyond the city.](media/skyline.jpg?v=2)](https://yuanshan-in-miniature.chjzzzz.chatgpt.site/#entrance)

Step out between the [guardian lions](https://yuanshan-in-miniature.chjzzzz.chatgpt.site/#entrance) and look across the city toward Taipei 101. The gold roof below marks the gate where the uphill walk begins.

Pairs of stone lions (石獅) have symbolized protection since at least the Han dynasty. The lions in the Grand Hotel’s garden plaza predate the hotel itself. According to the hotel, Japanese authorities required the Lin family of Banqiao to provide the pair for the Shinto shrine that once stood on this hill.

*Sources — [The Metropolitan Museum of Art, “Guardian Lion”](https://www.metmuseum.org/art/collection/search/49575) · [The Grand Hotel, “Stone Lions from the Lin family”](https://www.grand-hotel.org/EN/official/about-floor.aspx?gh=TP)*

## Inside the tour

| [Ceremonial gate](https://yuanshan-in-miniature.chjzzzz.chatgpt.site/#gate) | [Front entrance](https://yuanshan-in-miniature.chjzzzz.chatgpt.site/#entrance) |
| :---: | :---: |
| ![The illuminated hotel framed by the gate and its gold lettering at dusk](media/gate.jpg?v=2) | ![A carved stone lion beside the red carpet under the lanterns](media/corner.jpg?v=2) |
| [**Grand lobby**](https://yuanshan-in-miniature.chjzzzz.chatgpt.site/#lobby) | [**Yuan Yuan**](https://yuanshan-in-miniature.chjzzzz.chatgpt.site/#dining) |
| ![The painted ceiling, vermilion columns and twin staircases of the lobby](media/lobby.jpg?v=2) | ![Tea, steamed buns and blue-and-white porcelain on a round dining table](media/dining.jpg?v=2) |
| [**Horizon twin**](https://yuanshan-in-miniature.chjzzzz.chatgpt.site/#twin) | [**Corner suite bathroom**](https://yuanshan-in-miniature.chjzzzz.chatgpt.site/#suite-bath) |
| ![A single lamp between two beds under paired landscape paintings](media/twin.jpg?v=2) | ![Orchids beside a double vanity, with a soaking tub beyond](media/bathroom.jpg?v=2) |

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
- [media/](media/) contains the 1920 × 1080 film at 24 fps and eight stills rendered separately for this gallery. The four interior views use the tour’s geometry with custom lighting and materials in Blender Cycles.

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

---

*This project is a test of Astra 6.3.*
