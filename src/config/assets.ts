/**
 * Central asset manifest.
 * Swap any entry to a public URL or `/assets/...` path to load custom assets without changing code.
 * Set `panoramaMode: 'equirect'` for true 2:1 360x180 equirectangular images, or `'wide'` for
 * curved panoramic architectural renders (16:9 / 21:9).
 */
export interface PanoramaEntry {
  url: string;
  mode: 'equirect' | 'wide';
}

export interface AssetManifest {
  hdri: {
    day: string | null;
    sunset: string | null;
    night: string | null;
  };
  models: {
    /** Drop CC0 .glb files in public/models/ and uncomment these paths to auto-load with zero code edits. */
    oliveTrees: Array<string | null>;
    broadleafTrees: Array<string | null>;
    palmTrees: Array<string | null>;
    luxurySedan: string | null;
    luxurySuv: string | null;
    loungeChair: string | null;
    diningChair: string | null;
  };
  skylineBackdrop: string | null;
  textures: {
    marbleAlbedo: string | null;
    walnutAlbedo: string | null;
    grassAlbedo: string | null;
    asphaltAlbedo: string | null;
    travertineAlbedo: string | null;
  };
  panoramas: Record<string, PanoramaEntry | null>;
  bookingPreviews: Record<string, string | null>;
  arrivalThumbs: Record<string, string | null>;
}

export const ASSET_MANIFEST: AssetManifest = {
  hdri: {
    day: null,
    sunset: null,
    night: null,
  },
  models: {
    // Example when added to public/models/:
    // oliveTrees: ['/models/olive-1.glb', '/models/olive-2.glb', '/models/olive-3.glb'],
    // broadleafTrees: ['/models/broadleaf-1.glb', '/models/broadleaf-2.glb', '/models/broadleaf-3.glb'],
    // palmTrees: ['/models/palm-1.glb', '/models/palm-2.glb', '/models/palm-3.glb'],
    // luxurySuv: '/models/suv-white.glb',
    // luxurySedan: '/models/sedan-luxury.glb',
    oliveTrees: [null, null, null],
    broadleafTrees: [null, null, null],
    palmTrees: [null, null, null],
    luxurySedan: null,
    luxurySuv: null,
    loungeChair: null,
    diningChair: null,
  },
  skylineBackdrop: null,
  textures: {
    marbleAlbedo: null,
    walnutAlbedo: null,
    grassAlbedo: null,
    asphaltAlbedo: null,
    travertineAlbedo: null,
  },
  panoramas: {
    // Photorealistic curved panoramic room views (all units wired seamlessly)
    '14b-living': { url: '/assets/pano-14b-living.jpg', mode: 'wide' },
    '14b-master': { url: '/assets/pano-14b-master.jpg', mode: 'wide' },
    '14b-kitchen': { url: '/assets/pano-14b-kitchen.jpg', mode: 'wide' },
    '14b-guest': { url: '/assets/pano-14b-guest.jpg', mode: 'wide' },
    '14b-spa': { url: '/assets/pano-14b-spa.jpg', mode: 'wide' },
    // PH 20 penthouse rooms — every room has its own unique photoreal image (1:1 match with pins 01–04!)
    'ph20-grand-salon': { url: '/assets/pano-ph20-grand-salon.jpg', mode: 'wide' },
    'ph20-sky-spa': { url: '/assets/preview-ph20.jpg', mode: 'wide' },
    'ph20-dining': { url: '/assets/pano-ph20-dining.jpg', mode: 'wide' },
    'ph20-suite': { url: '/assets/pano-ph20-suite.jpg', mode: 'wide' },
    'ph19-salon': { url: '/assets/pano-ph20-grand-salon.jpg', mode: 'wide' },
    'ph19-spa': { url: '/assets/preview-ph20.jpg', mode: 'wide' },
    // All additional residences share our photoreal living room panorama
    '16a-living': { url: '/assets/pano-14b-living.jpg', mode: 'wide' },
    '15b-living': { url: '/assets/pano-14b-living.jpg', mode: 'wide' },
    '12a-living': { url: '/assets/pano-14b-living.jpg', mode: 'wide' },
    '11b-living': { url: '/assets/pano-14b-living.jpg', mode: 'wide' },
    '09a-living': { url: '/assets/pano-14b-living.jpg', mode: 'wide' },
    '06b-living': { url: '/assets/pano-14b-living.jpg', mode: 'wide' },
  },
  bookingPreviews: {
    PH20: '/assets/preview-ph20.jpg',
    PH19: '/assets/preview-ph20.jpg',
    '14B': '/assets/preview-14b.jpg',
    '16A': '/assets/preview-14b.jpg',
    '15B': '/assets/preview-14b.jpg',
    '12A': '/assets/preview-14b.jpg',
    '11B': '/assets/preview-14b.jpg',
    '09A': '/assets/preview-14b.jpg',
    '06B': '/assets/preview-14b.jpg',
  },
  arrivalThumbs: {
    entrance: '/assets/thumb-entrance.jpg',
    fountain: '/assets/thumb-fountain.jpg',
    'porte-cochere': '/assets/thumb-porte-cochere.jpg',
  },
};
