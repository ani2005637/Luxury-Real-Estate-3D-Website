# Assets & Attribution

This application runs completely self-contained with zero broken external asset links. Every external slot is wired through [`src/config/assets.ts`](src/config/assets.ts) so custom CC0 HDRIs, `.glb` models, or 360° equirectangular renders can be dropped in without changing application code.

## Photorealistic Panoramic Interiors & Preview Renders (`public/assets/`)
Generated specifically for this project (unbranded; no text, logos, watermarks, or people):
- `pano-14b-living.jpg` — Curved bouclé living room, fire table, olive tree, fluted walnut & skyline
- `pano-14b-master.jpg` — Backlit golden onyx master suite, emerald bench, globe lamps & golf view
- `pano-14b-kitchen.jpg` — Calacatta waterfall island, marble dining table, orange velvet chairs & globe pendants
- `pano-14b-guest.jpg` — Fluted walnut guest suite, terracotta accents & skyline desk
- `pano-14b-spa.jpg` — Book-matched Calacatta marble spa bath, backlit mirror, fluted double vanity & oval tub
- `preview-ph20.jpg` — Golden-hour penthouse terrace with turquoise pool/jacuzzi (used for Booking Modal & `PH 20` Sky spa)
- `preview-14b.jpg` — Late-afternoon living room preview (used for Booking Modal)
- `thumb-entrance.jpg`, `thumb-fountain.jpg`, `thumb-gardens.jpg` — Arrival camera-fly thumbnail cards

## Fonts (Google Fonts — SIL Open Font License 1.1)
- **Cormorant Garamond** — https://fonts.google.com/specimen/Cormorant+Garamond
- **Inter** — https://fonts.google.com/specimen/Inter

## Built-in Procedural PBR Textures (`src/utils/proceduralTextures.ts`)
- Striped golf course turf (`getGrassTexture`)
- Plank oak & walnut wood (`getWoodTexture`)
- Fluted walnut vertical slats (`getFlutedWalnutTexture`)
- Fine aggregate asphalt road surface (`getAsphaltTexture`)
- Travertine architectural stone (`getTravertineTexture`)
- Veined Calacatta gold/taupe marble (`getMarbleTexture`)
- Backlit golden onyx feature stone (`getOnyxTexture`)
- Woven bouclé cream fabric (`getBoucleTexture`)
- Turquoise pool mosaic tiles (`getPoolTileTexture`)
- Abstract emerald/gold & terracotta artwork (`getAbstractArtTexture`)
- Distant skyline facade & emissive window grids (`getCityFacadeTextures`)

## Swapping in True 2:1 Equirectangular 360° Renders or `.glb` Models
Populate any entry in `ASSET_MANIFEST` ([`src/config/assets.ts`](src/config/assets.ts)):
- For full 360°×180° equirectangular panoramas, set `{ url: '/assets/...', mode: 'equirect' }`.
- For wide architectural renders (16:9 / 21:9), set `{ url: '/assets/...', mode: 'wide' }`.
- Recommended CC0 sources: Poly Haven (`https://polyhaven.com/`), ambientCG (`https://ambientcg.com/`).

## Core Libraries (MIT License)
- `three`, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, `postprocessing`, `react`, `react-dom`, `zustand`, `lucide-react`, `tailwindcss`, `vite`
- `gsap` (Standard GSAP Web License)
