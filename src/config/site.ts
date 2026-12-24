export type AvailabilityStatus = 'available' | 'reserved' | 'sold';

export interface RoomHotspot {
  id: string;
  targetRoomId: string;
  label: string;
  position: [number, number, number];
}

export interface RoomData {
  id: string;
  number: string;
  name: string;
  subtitle: string;
  floorId: string;
  cameraPosition: [number, number, number];
  defaultYaw: number;
  defaultPitch: number;
  accentColor: string;
  hotspots: RoomHotspot[];
}

export interface ResidenceUnit {
  id: string;
  unit: string;
  name: string;
  category: 'penthouse' | 'residence';
  tower: 'north' | 'south';
  level: number;
  interiorArea: number;
  terraceArea: number;
  bedrooms: string;
  heightMeters: number;
  status: AvailabilityStatus;
  summary: string;
  hasPool?: boolean;
  rooms: RoomData[];
}

export interface ArrivalSpot {
  id: 'entrance' | 'fountain' | 'gardens';
  label: string;
  subtitle: string;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
}

export const SITE_CONFIG = {
  /** Leave empty to keep the interface unbranded. */
  brandName: '',
  brandTagline: '',
  pageTitle: 'Luxury Residences',
  colors: {
    navy: '#14213D',
    gold: '#C19A45',
    cream: '#F2EDE3',
    darkGlass: 'rgba(23, 19, 15, 0.82)',
    darkGlassSolid: '#17130F',
  },
  defaultFloorId: '14B',
  defaultPenthouseId: 'PH20',
  defaultTimeOfDay: 16.5,
  bookingSlots: ['Morning', 'Afternoon', 'Golden hour'] as const,
  bookingDisclaimer:
    'A private advisor confirms within 24 hours. This is a concept — no data leaves your browser.',
  arrivalTitle: 'Arrival',
} as const;

export const RESIDENCE_UNITS: ResidenceUnit[] = [
  {
    id: 'PH20',
    unit: 'PH 20',
    name: 'The Zenith',
    category: 'penthouse',
    tower: 'south',
    level: 20,
    interiorArea: 468,
    terraceArea: 140,
    bedrooms: '4 + sky spa',
    heightMeters: 60,
    status: 'available',
    hasPool: true,
    summary: 'Full-floor crown penthouse with panoramic wraparound terrace and private sky pool.',
    rooms: [
      {
        id: 'ph20-grand-salon',
        number: '01',
        name: 'Grand salon',
        subtitle: 'Sculptural salon · Horizon table',
        floorId: 'PH20',
        cameraPosition: [0, 1.65, 2.8],
        defaultYaw: 0,
        defaultPitch: -0.05,
        accentColor: '#C86D3B',
        hotspots: [
          { id: 'hs-gs-ss', targetRoomId: 'ph20-sky-spa', label: 'Sky spa', position: [2.25, 1.4, -1.9] },
          { id: 'hs-gs-dg', targetRoomId: 'ph20-dining', label: 'Dining gallery', position: [-2.15, 1.4, -1.8] },
          { id: 'hs-gs-ps', targetRoomId: 'ph20-suite', label: 'Private suite', position: [0.1, 1.45, -3.6] },
        ],
      },
      {
        id: 'ph20-sky-spa',
        number: '02',
        name: 'Sky spa',
        subtitle: 'Private pool · Horizon deck',
        floorId: 'PH20',
        cameraPosition: [0, 1.65, 2.6],
        defaultYaw: 0.15,
        defaultPitch: -0.06,
        accentColor: '#3B9A9C',
        hotspots: [
          { id: 'hs-ss-gs', targetRoomId: 'ph20-grand-salon', label: 'Grand salon', position: [-2.1, 1.4, -1.7] },
          { id: 'hs-ss-ps', targetRoomId: 'ph20-suite', label: 'Private suite', position: [2.05, 1.4, -2.0] },
        ],
      },
      {
        id: 'ph20-dining',
        number: '03',
        name: 'Dining gallery',
        subtitle: 'Sculptural marble · Twelve seats',
        floorId: 'PH20',
        cameraPosition: [0, 1.62, 2.7],
        defaultYaw: -0.1,
        defaultPitch: -0.04,
        accentColor: '#D4733D',
        hotspots: [
          { id: 'hs-dg-gs', targetRoomId: 'ph20-grand-salon', label: 'Grand salon', position: [2.1, 1.4, -1.7] },
          { id: 'hs-dg-ps', targetRoomId: 'ph20-suite', label: 'Private suite', position: [-2.0, 1.4, -2.2] },
        ],
      },
      {
        id: 'ph20-suite',
        number: '04',
        name: 'Private suite',
        subtitle: 'Corner sanctuary · Walk-in dressing',
        floorId: 'PH20',
        cameraPosition: [0, 1.6, 2.6],
        defaultYaw: 0.08,
        defaultPitch: -0.04,
        accentColor: '#C19A45',
        hotspots: [
          { id: 'hs-ps-gs', targetRoomId: 'ph20-grand-salon', label: 'Grand salon', position: [-2.0, 1.4, -1.9] },
          { id: 'hs-ps-ss', targetRoomId: 'ph20-sky-spa', label: 'Sky spa', position: [2.1, 1.4, -1.8] },
        ],
      },
    ],
  },
  {
    id: 'PH19',
    unit: 'PH 19',
    name: 'The Sovereign',
    category: 'penthouse',
    tower: 'south',
    level: 19,
    interiorArea: 424,
    terraceArea: 112,
    bedrooms: '3 + study',
    heightMeters: 57,
    status: 'reserved',
    hasPool: true,
    summary: 'Elevated sky residence with double-height corner lounge and west-facing terrace.',
    rooms: [
      {
        id: 'ph19-salon',
        number: '01',
        name: 'Grand salon',
        subtitle: 'Panoramic corner living',
        floorId: 'PH19',
        cameraPosition: [0, 1.65, 2.8],
        defaultYaw: 0,
        defaultPitch: -0.05,
        accentColor: '#C86D3B',
        hotspots: [
          { id: 'hs-ph19-spa', targetRoomId: 'ph19-spa', label: 'Sky spa', position: [3.6, 1.35, -1.5] },
        ],
      },
      {
        id: 'ph19-spa',
        number: '02',
        name: 'Sky spa',
        subtitle: 'Heated terrace plunge',
        floorId: 'PH19',
        cameraPosition: [0, 1.65, 2.6],
        defaultYaw: 0,
        defaultPitch: -0.06,
        accentColor: '#3B9A9C',
        hotspots: [
          { id: 'hs-ph19-back', targetRoomId: 'ph19-salon', label: 'Grand salon', position: [-3.5, 1.35, -1.2] },
        ],
      },
    ],
  },
  {
    id: '16A',
    unit: '16A',
    name: 'The Horizon',
    category: 'residence',
    tower: 'north',
    level: 16,
    interiorArea: 318,
    terraceArea: 58,
    bedrooms: '3 bedrooms',
    heightMeters: 49,
    status: 'available',
    summary: 'Expansive north-tower residence framing uninterrupted park and skyline views.',
    rooms: [
      {
        id: '16a-living',
        number: '01',
        name: 'Living room',
        subtitle: 'Curved skyline glazing',
        floorId: '16A',
        cameraPosition: [0, 1.62, 2.7],
        defaultYaw: 0,
        defaultPitch: -0.05,
        accentColor: '#C86D3B',
        hotspots: [],
      },
    ],
  },
  {
    id: '15B',
    unit: '15B',
    name: 'The Panorama',
    category: 'residence',
    tower: 'south',
    level: 15,
    interiorArea: 344,
    terraceArea: 66,
    bedrooms: '3 + study',
    heightMeters: 52,
    status: 'sold',
    summary: 'High-floor south residence with curved dining terrace and oak millwork.',
    rooms: [
      {
        id: '15b-living',
        number: '01',
        name: 'Living room',
        subtitle: 'Warm timber & cream stone',
        floorId: '15B',
        cameraPosition: [0, 1.62, 2.7],
        defaultYaw: 0,
        defaultPitch: -0.05,
        accentColor: '#C86D3B',
        hotspots: [],
      },
    ],
  },
  {
    id: '14B',
    unit: '14B',
    name: 'The Belvedere',
    category: 'residence',
    tower: 'south',
    level: 14,
    interiorArea: 352,
    terraceArea: 72,
    bedrooms: '2 + study',
    heightMeters: 55,
    status: 'available',
    summary: 'Signature corner residence with curved wraparound terrace, fire lounge, and spa bath.',
    rooms: [
      {
        id: '14b-living',
        number: '01',
        name: 'Living room',
        subtitle: 'Curved glazing · Fire lounge',
        floorId: '14B',
        cameraPosition: [0, 1.62, 2.8],
        defaultYaw: 0.06,
        defaultPitch: -0.04,
        accentColor: '#C86D3B',
        hotspots: [
          { id: 'hs-lv-mb', targetRoomId: '14b-master', label: 'Master bedroom', position: [2.25, 1.42, -2.1] },
          { id: 'hs-lv-kd', targetRoomId: '14b-kitchen', label: 'Kitchen & dining', position: [-2.15, 1.42, -2.1] },
        ],
      },
      {
        id: '14b-master',
        number: '02',
        name: 'Master bedroom',
        subtitle: 'Onyx feature wall · Corner view',
        floorId: '14B',
        cameraPosition: [0, 1.6, 2.6],
        defaultYaw: 0.12,
        defaultPitch: -0.04,
        accentColor: '#2E7D6F',
        hotspots: [
          { id: 'hs-mb-lv', targetRoomId: '14b-living', label: 'Living room', position: [-2.1, 1.4, -2.0] },
          { id: 'hs-mb-sb', targetRoomId: '14b-spa', label: 'Spa bath', position: [2.1, 1.4, -2.2] },
        ],
      },
      {
        id: '14b-kitchen',
        number: '03',
        name: 'Kitchen & dining',
        subtitle: 'Calacatta island · Walnut joinery',
        floorId: '14B',
        cameraPosition: [0, 1.62, 2.6],
        defaultYaw: -0.08,
        defaultPitch: -0.04,
        accentColor: '#C19A45',
        hotspots: [
          { id: 'hs-kd-lv', targetRoomId: '14b-living', label: 'Living room', position: [2.15, 1.4, -1.9] },
          { id: 'hs-kd-gs', targetRoomId: '14b-guest', label: 'Guest suite', position: [-2.1, 1.4, -2.2] },
        ],
      },
      {
        id: '14b-guest',
        number: '04',
        name: 'Guest suite',
        subtitle: 'Private retreat · Park outlook',
        floorId: '14B',
        cameraPosition: [0, 1.6, 2.5],
        defaultYaw: 0.05,
        defaultPitch: -0.04,
        accentColor: '#B57A4A',
        hotspots: [
          { id: 'hs-gs-kd', targetRoomId: '14b-kitchen', label: 'Kitchen & dining', position: [-2.05, 1.4, -1.9] },
          { id: 'hs-gs-sb', targetRoomId: '14b-spa', label: 'Spa bath', position: [2.05, 1.4, -1.9] },
        ],
      },
      {
        id: '14b-spa',
        number: '05',
        name: 'Spa bath',
        subtitle: 'Veined marble · Double vanity',
        floorId: '14B',
        cameraPosition: [0, 1.58, 2.4],
        defaultYaw: 0,
        defaultPitch: -0.03,
        accentColor: '#C19A45',
        hotspots: [
          { id: 'hs-sb-mb', targetRoomId: '14b-master', label: 'Master bedroom', position: [-2.0, 1.42, -2.1] },
          { id: 'hs-sb-lv', targetRoomId: '14b-living', label: 'Living room', position: [2.1, 1.42, -2.6] },
        ],
      },
    ],
  },
  {
    id: '12A',
    unit: '12A',
    name: 'The Terrace',
    category: 'residence',
    tower: 'north',
    level: 12,
    interiorArea: 286,
    terraceArea: 62,
    bedrooms: '2 + study',
    heightMeters: 40,
    status: 'available',
    summary: 'Sunlit mid-tower residence overlooking the lake and manicured fairways.',
    rooms: [
      {
        id: '12a-living',
        number: '01',
        name: 'Living room',
        subtitle: 'Lakeside daylight aspect',
        floorId: '12A',
        cameraPosition: [0, 1.62, 2.7],
        defaultYaw: 0,
        defaultPitch: -0.05,
        accentColor: '#C86D3B',
        hotspots: [],
      },
    ],
  },
  {
    id: '11B',
    unit: '11B',
    name: 'The Atrium',
    category: 'residence',
    tower: 'south',
    level: 11,
    interiorArea: 304,
    terraceArea: 54,
    bedrooms: '3 bedrooms',
    heightMeters: 37,
    status: 'available',
    summary: 'Generous open-plan layout with sculptural curved balconies and bronze accents.',
    rooms: [
      {
        id: '11b-living',
        number: '01',
        name: 'Living room',
        subtitle: 'Open lounge & dining',
        floorId: '11B',
        cameraPosition: [0, 1.62, 2.7],
        defaultYaw: 0,
        defaultPitch: -0.05,
        accentColor: '#C86D3B',
        hotspots: [],
      },
    ],
  },
  {
    id: '09A',
    unit: '09A',
    name: 'The Solace',
    category: 'residence',
    tower: 'north',
    level: 9,
    interiorArea: 268,
    terraceArea: 48,
    bedrooms: '2 bedrooms',
    heightMeters: 31,
    status: 'reserved',
    summary: 'Tranquil park-level residence tailored for quiet indoor-outdoor living.',
    rooms: [
      {
        id: '09a-living',
        number: '01',
        name: 'Living room',
        subtitle: 'Garden canopy outlook',
        floorId: '09A',
        cameraPosition: [0, 1.62, 2.7],
        defaultYaw: 0,
        defaultPitch: -0.05,
        accentColor: '#C86D3B',
        hotspots: [],
      },
    ],
  },
  {
    id: '06B',
    unit: '06B',
    name: 'The Gardenia',
    category: 'residence',
    tower: 'south',
    level: 6,
    interiorArea: 252,
    terraceArea: 46,
    bedrooms: '2 bedrooms',
    heightMeters: 22,
    status: 'available',
    summary: 'Elevated treetop perspective immersed in landscaped palm gardens.',
    rooms: [
      {
        id: '06b-living',
        number: '01',
        name: 'Living room',
        subtitle: 'Palm canopy terrace',
        floorId: '06B',
        cameraPosition: [0, 1.62, 2.7],
        defaultYaw: 0,
        defaultPitch: -0.05,
        accentColor: '#C86D3B',
        hotspots: [],
      },
    ],
  },
];

export const ARRIVAL_SPOTS: ArrivalSpot[] = [
  {
    id: 'entrance',
    label: 'Entrance',
    subtitle: 'Revolving lobby',
    cameraPosition: [10.5, 3.6, 23.5],
    cameraTarget: [-0.6, 3.2, 10.6],
  },
  {
    id: 'fountain',
    label: 'Fountain court',
    subtitle: 'Water feature',
    cameraPosition: [18, 4.4, 46],
    cameraTarget: [0, 2.8, 28],
  },
  {
    id: 'gardens',
    label: 'Gardens',
    subtitle: 'Olive promenade',
    cameraPosition: [-17.5, 4.2, 29.5],
    cameraTarget: [3.2, 4.0, 12.0],
  },
];

export function getUnitById(id: string): ResidenceUnit {
  return RESIDENCE_UNITS.find((u) => u.id === id) ?? RESIDENCE_UNITS.find((u) => u.id === '14B')!;
}
