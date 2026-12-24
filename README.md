# Luxury Residences — Interactive 3D Showcase

A responsive (desktop + mobile) interactive architectural web experience featuring a twin-volume luxury residential tower, dynamic 24-hour day-to-night cycle, interactive floor cutaway explorer, photorealistic panoramic room tours, ground-level arrival court, and private viewing request modal.

## Features

- **Minimal Architectural Loader & Top Navigation:** Floating white pill navigation with responsive desktop and mobile layouts.
- **Twin-Volume Exterior & Estate Environment:** Curved balcony slabs with travertine finishes, bronze mullions, fluted walnut podium, rounded cantilevered porte-cochère canopy with recessed downlights, cylindrical clear-glass revolving door drum, curved bronze rotunda wing, striped olive/moss golf turf, multi-tuft organic trees, layered tropical palms, reflective lakes, and a distant stepped/spired skyline with night aviation beacons.
- **24-Hour Day-to-Night Slider:** Smoothly animates sky gradients, horizon fog, sun arc/shadows, glowing balcony LED rim strips, warm interior window bays, skyline city lights, avenue bollards, fountain uplight ring, vehicle LEDs, and selective bloom.
- **Floor Picker & Cutaway Explorer:** Grouped Penthouses and Residences dropdown with availability legend, gold tower hover highlight + floating 3D label, upper-floor lift-and-fade reveal, furnished floorplates (including `PH 20`'s mosaic turquoise sky pool and `14B`'s circular fire lounge), compact numbered room pins (`01`–`05` / `01`–`04`) with hover labels, and responsive detail card / bottom sheet.
- **Panoramic Interior Room Tours:** Drag-to-look and zoom panoramic viewer (`wide` curved arc or full `equirect` 360°×180° mode via `src/config/assets.ts`), live compass degrees, `< / >` stepper arrows, clickable room hotspots, scrollable numbered room pills, and serif room titles.
- **Ground-Level Arrival View:** Animated 16-jet parabolic fountain with droplets and concentric ripples, sculpted contemporary vehicles with dusk/night LED lighting, interactive 3D hotspots, and three camera-fly cards (*Entrance*, *Fountain court*, *Gardens*) with photography thumbnails.
- **Private Viewing Booking Modal:** Split dark-glass modal on desktop / full-height bottom sheet on mobile with dynamic unit preview photography, inline validation, preferred time chips, confirmation screen, and browser-only concept note (no backend required).

## Tech Stack

- Vite, React, TypeScript, Tailwind CSS
- Three.js, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`
- GSAP, Zustand, Lucide Icons

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Customization

- **Units, Rooms & Copy:** Edit [`src/config/site.ts`](src/config/site.ts).
- **Assets & Panoramas:** Edit [`src/config/assets.ts`](src/config/assets.ts) to swap in custom `.glb` models, HDRIs, booking previews, or `2:1` equirectangular 360° renders.
- **Attribution:** See [`ASSETS.md`](ASSETS.md).

## License

For demonstration and concept showcase use.
