# Assets & Attribution

This application runs completely self-contained with zero broken external asset links. Every external slot is wired through [`src/config/assets.ts`](src/config/assets.ts) so custom CC0 HDRIs, `.glb` models, or true 2:1 360° equirectangular renders can be dropped in without changing application code.

## Photorealistic Panoramic Interiors & Preview Renders (`public/assets/`)
Generated specifically for this project (unbranded; no text, logos, watermarks, or people):

**Residence 14B (`14B · The Belvedere`)**
- `pano-14b-living.jpg` — Curved bouclé living room, fire table, olive tree, fluted walnut & skyline
- `pano-14b-master.jpg` — Backlit golden onyx master suite, emerald bench, globe lamps & park view
- `pano-14b-kitchen.jpg` — Calacatta waterfall island, marble dining table, orange velvet chairs & globe pendants
- `pano-14b-guest.jpg` — Fluted walnut guest suite, terracotta accents & skyline desk
- `pano-14b-spa.jpg` — Book-matched Calacatta marble spa bath, backlit mirror, fluted double vanity & oval tub

**Crown Penthouse PH 20 (`PH 20 · The Zenith`)**
- `pano-ph20-grand-salon.jpg` — Curved 20th-floor salon, white bouclé sectional, linear fire coffee table, brass ring pendants, backlit onyx & olive tree
- `preview-ph20.jpg` — Golden-hour penthouse terrace with turquoise pool/jacuzzi (used for Booking Modal & `PH 20` Sky spa)
- `pano-ph20-dining.jpg` — Sculptural Calacatta gold marble dining table, cognac leather chairs, alabaster globe pendants & emerald-gold gallery canvas
- `pano-ph20-suite.jpg` — Walnut king platform bed, burnt-orange throw, emerald bench, backlit honey onyx headboard & leather lounge chairs

**Shared Previews & Arrival Thumbnails**
- `preview-14b.jpg` — Late-afternoon living room preview (used for Booking Modal)
- `thumb-entrance.jpg`, `thumb-fountain.jpg`, `thumb-porte-cochere.jpg` — Genuine cropped renders captured directly from the live 3D scene at each exact Arrival camera view (no stock or AI photos)

## Fonts (Google Fonts — SIL Open Font License 1.1)
- **Cormorant Garamond** — https://fonts.google.com/specimen/Cormorant+Garamond
- **Inter** — https://fonts.google.com/specimen/Inter

## Built-in Procedural PBR Textures (`src/utils/proceduralTextures.ts`)
- Striped golf course turf (`getGrassTexture`)
- Plank oak & walnut wood (`getWoodTexture`)
- Fluted walnut vertical slats (`getFlutedWalnutTexture`)
- Neutral fine aggregate asphalt road surface (`getAsphaltTexture`)
- Travertine architectural stone (`getTravertineTexture`)
- Veined Calacatta gold/taupe marble (`getMarbleTexture`)
- Backlit golden onyx feature stone (`getOnyxTexture`)
- Woven bouclé cream fabric (`getBoucleTexture`)
- Turquoise pool mosaic tiles (`getPoolTileTexture`)
- Alpha-cutout olive foliage spray cards (`getLeafSprayTexture`)
- Abstract emerald/gold & terracotta artwork (`getAbstractArtTexture`)
- High-resolution 512×1024 curtain-wall skyline facade & emissive window grids (`getCityFacadeTextures`)
- Procedural PBR bump maps: turf grain (`getGrassBumpTexture`), travertine stone (`getTravertineBumpTexture`), wood planks (`getWoodBumpTexture`), and asphalt aggregate (`getAsphaltBumpTexture`)

## Swapping in True 2:1 Equirectangular 360° Renders or CC0 `.glb` Models
Because external downloads are blocked inside this build environment, procedural geometry is used for cars and trees. Populate any entry in `ASSET_MANIFEST` ([`src/config/assets.ts`](src/config/assets.ts)) when adding local files:
- For full 360°×180° equirectangular panoramas, set `{ url: '/assets/...', mode: 'equirect' }`.
- For wide architectural renders (16:9 / 21:9), set `{ url: '/assets/...', mode: 'wide' }`.
- Recommended CC0 sources:
  - Cars: Kenney Car Kit (`https://kenney.nl/assets/car-kit`), Quaternius Ultimate Vehicles (`https://quaternius.com/packs/ultimatevehicles.html`), Khronos `ToyCar` (`https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/ToyCar`)
  - Trees/Palms: Poly Haven Nature (`https://polyhaven.com/models/nature`), Quaternius Ultimate Nature (`https://quaternius.com/packs/ultimatenature.html`)
  - HDRIs/Textures: Poly Haven (`https://polyhaven.com/`), ambientCG (`https://ambientcg.com/`)

## Core Libraries (MIT License)
- `three`, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, `postprocessing`, `react`, `react-dom`, `zustand`, `lucide-react`, `tailwindcss`, `vite`
- `gsap` (Standard GSAP Web License)
