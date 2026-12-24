# Drop-in CC0 `.glb` Models

Drop any downloaded CC0 `.glb` files into this folder (`public/models/`) using the exact filenames below, then uncomment the matching paths in [`src/config/assets.ts`](../../src/config/assets.ts). The loader auto-normalizes scale, grounds each model flush on `y = 0`, applies random rotation/scale, and enables soft shadows.

## Trees (3 variations each)
- `olive-1.glb`, `olive-2.glb`, `olive-3.glb` — Olive / Mediterranean trees (flanking the Arrival lawn & stone planter)
- `broadleaf-1.glb`, `broadleaf-2.glb`, `broadleaf-3.glb` — Parkland broadleaf canopy trees
- `palm-1.glb`, `palm-2.glb`, `palm-3.glb` — Palm trees lining the arrival avenue

## Vehicles (optional)
- `suv-white.glb` — White luxury SUV in front of the Fountain court
- `sedan-luxury.glb` — Luxury sedan near the glass Entrance & Porte-cochère

## Skyline Backdrop (optional)
- Save a high-resolution `2:1` transparent-sky PNG/WebP skyline panorama to `public/assets/skyline-backdrop.png` and set `skylineBackdrop: '/assets/skyline-backdrop.png'` in `src/config/assets.ts`.

## Verified CC0 Sources
- Trees & olive `.glb` index: https://github.com/mintdotgg/free-3d-models/blob/main/categories/trees.md
- Palm & plant `.glb` index: https://github.com/mintdotgg/free-3d-models/blob/main/categories/plants.md
- Poly Haven Nature (`.blend`/`.fbx` -> export `.glb`): https://polyhaven.com/models/nature/trees
- Poly Pizza Palm Trees: https://poly.pizza/search/Palm%20tree
- Quaternius Ultimate Nature: https://quaternius.com/packs/ultimatenature.html
- Kenney Car Kit: https://kenney.nl/assets/car-kit
- Quaternius Ultimate Vehicles: https://quaternius.com/packs/ultimatevehicles.html
- Khronos `ToyCar`: https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/ToyCar
