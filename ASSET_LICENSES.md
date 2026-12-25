# Asset Licences & Attribution

All bundled assets, environment maps, textures, fonts, and libraries used in this project are documented below. No copyrighted, watermarked, or third-party branded property assets are included.

## 1. HDRI Environment Maps (`public/hdri/`)

All three 1K equirectangular `.hdr` environment maps are sourced from [Poly Haven](https://polyhaven.com/) under the **CC0 1.0 Universal (Public Domain Dedication)** licence — free for personal and commercial use with no attribution required (attribution listed below for transparency).

| Local File | Poly Haven Asset ID | Name | Authors | Size (bytes) | Licence | Source URL |
| :--- | :--- | :--- | :--- | ---: | :--- | :--- |
| `public/hdri/golden-hour.hdr` | `belfast_sunset_puresky` | Belfast Sunset (Pure Sky) | Greg Zaal, Dimitrios Savva, Jarod Guest | 1,190,247 | CC0 1.0 | https://polyhaven.com/a/belfast_sunset_puresky |
| `public/hdri/blue-hour.hdr` | `evening_road_01_puresky` | Evening Road 01 (Pure Sky) | Jarod Guest, Sergej Majboroda | 1,309,268 | CC0 1.0 | https://polyhaven.com/a/evening_road_01_puresky |
| `public/hdri/night.hdr` | `dikhololo_night` | Dikhololo Night | Greg Zaal | 1,745,132 | CC0 1.0 | https://polyhaven.com/a/dikhololo_night |

Direct download endpoints (1K HDR):
- `https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/belfast_sunset_puresky_1k.hdr`
- `https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/evening_road_01_puresky_1k.hdr`
- `https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/dikhololo_night_1k.hdr`

Fallback: `SkyAndLighting.tsx` wraps `<DreiEnvironment files={...} />` in `<HdriErrorBoundary>` + `<Suspense>` and falls back automatically to the procedural `<Lightformer>` sunset rig if an HDRI fails to load or while switching bands.

## 2. Project Architectural & Interior Renders (`public/assets/`)

Generated project-original concept imagery (no third-party brands, logos, or watermarks):
- `pano-14b-living.jpg`, `pano-14b-master.jpg`, `pano-14b-kitchen.jpg`, `pano-14b-guest.jpg`, `pano-14b-spa.jpg`
- `pano-ph20-grand-salon.jpg`, `pano-ph20-dining.jpg`, `pano-ph20-suite.jpg`
- `preview-14b.jpg`, `preview-ph20.jpg`
- `thumb-entrance.jpg`, `thumb-fountain.jpg`, `thumb-porte-cochere.jpg`

## 3. PBR Textures (`public/textures/`)

All 1K PBR texture sets (Diffuse, OpenGL Normal, Roughness) are sourced from [Poly Haven](https://polyhaven.com/textures) under **CC0 1.0 Universal** (commercial use permitted, no attribution required).

| Local Directory | Poly Haven Asset ID | Authors | Files | Licence | Source URL |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `public/textures/asphalt/` | `asphalt_02` | Rob Tuytel | `diff.jpg`, `normal.jpg`, `rough.jpg` | CC0 1.0 | https://polyhaven.com/a/asphalt_02 |
| `public/textures/stone/` | `granite_tile_02` | Charlotte Baglioni | `diff.jpg`, `normal.jpg`, `rough.jpg` | CC0 1.0 | https://polyhaven.com/a/granite_tile_02 |
| `public/textures/concrete/` | `brushed_concrete` | Dario Barresi, Dimitrios Savva | `diff.jpg`, `normal.jpg`, `rough.jpg` | CC0 1.0 | https://polyhaven.com/a/brushed_concrete |
| `public/textures/wood/` | `american_walnut_veneer` | Jenelle van Heerden | `diff.jpg`, `normal.jpg`, `rough.jpg` | CC0 1.0 | https://polyhaven.com/a/american_walnut_veneer |

Runtime procedural fallback textures remain inside `src/utils/proceduralTextures.ts`.

## 4. Optimized 3D `.glb` Models (`public/models/`)

Both bundled architectural props are sourced from [Poly Haven](https://polyhaven.com/models) under **CC0 1.0 Universal**, packed into self-contained `.glb` files and WebP-compressed (`quality: 78`) via `@gltf-transform/cli`.

| Local File | Poly Haven Asset ID | Authors | Raw Size | Optimized GLB | Licence | Source URL |
| :--- | :--- | :--- | ---: | ---: | :--- | :--- |
| `public/models/street-furniture/planter-box.glb` | `planter_box_01` | James Ray Cock | 2.34 MB | 512.14 KB | CC0 1.0 | https://polyhaven.com/a/planter_box_01 |
| `public/models/street-furniture/brass-pot.glb` | `brass_pot_01` | Rico Cilliers | 1.52 MB | 222.56 KB | CC0 1.0 | https://polyhaven.com/a/brass_pot_01 |
| `public/models/vegetation/fern.glb` | `fern_02` | Rob Tuytel, Rico Cilliers | 1.15 MB | 295.52 KB | CC0 1.0 | https://polyhaven.com/a/fern_02 |

Note: `asphalt_02` (`diff.jpg`, `normal.jpg`, `rough.jpg`) is wired live as a full Diffuse + Normal + Roughness PBR material on the roundabout and arrival roads; `granite_tile_02` is preserved in `public/textures/stone/` while bright procedural travertine remains active on the main sunlit plaza. Architectural glass and brushed bronze use physically based `MeshPhysicalMaterial` / `MeshStandardMaterial` shaders with live HDRI reflections.

Additional drop-in slots (`public/models/{tower,vehicles,interiors}/`) remain ready in `src/config/assets.ts` for future verified CC0 vehicle/furniture `.glb` files.

Recommended CC0 sources:
- [Poly Haven](https://polyhaven.com/models) — CC0 1.0
- [Kenney](https://kenney.nl/assets) — CC0 1.0
- [Quaternius](https://quaternius.com/) — CC0 1.0
- [Khronos glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets) — check per-model licence

## 5. Typography & Core Libraries

| Package / Asset | Version | Licence |
| :--- | :--- | :--- |
| Google Fonts (`Cormorant Garamond`, `Inter`) | — | SIL OFL 1.1 |
| `react` / `react-dom` | `18.3.1` | MIT |
| `three` | `0.170.0` | MIT |
| `@react-three/fiber` | `8.18.0` | MIT |
| `@react-three/drei` | `9.122.0` | MIT |
| `@react-three/postprocessing` | `2.19.1` | MIT |
| `postprocessing` | `6.39.6` | Zlib / MIT |
| `zustand` | `5.1.1` | MIT |
| `gsap` | `3.15.1` | GSAP Standard "No Charge" Web Licence |
| `lucide-react` | `^0.475.0` | ISC |
| `gltfjsx` *(dev)* | `6.5.3` | MIT |
| `@gltf-transform/cli` *(dev)* | `4.5.1` | MIT |
