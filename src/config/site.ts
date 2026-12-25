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
  id: 'entrance' | 'fountain' | 'porte-cochere';
  label: string;
  subtitle: string;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  mobileCameraPosition: [number, number, number];
  mobileCameraTarget: [number, number, number];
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
  defaultTimeOfDay: 17.85,
  bookingSlots: ['Morning', 'Afternoon', 'Golden hour'] as const,
  bookingDisclaimer:
    'A private advisor confirms within 24 hours. This is a concept — no data leaves your browser.',
  arrivalTitle: 'Arrival',
} as const;

function buildResidenceRooms(floorId: string, livingSubtitle: string): RoomData[] {
  const p = floorId.toLowerCase();
  return [
    {
      id: `${p}-living`,
      number: '01',
      name: 'Living room',
      subtitle: livingSubtitle,
      floorId,
      cameraPosition: [0, 1.62, 2.8],
      defaultYaw: 0.06,
      defaultPitch: -0.04,
      accentColor: '#C86D3B',
      hotspots: [
        { id: `hs-${p}-lv-mb`, targetRoomId: `${p}-master`, label: 'Master bedroom', position: [2.25, 1.42, -2.1] },
        { id: `hs-${p}-lv-kd`, targetRoomId: `${p}-kitchen`, label: 'Kitchen & dining', position: [-2.15, 1.42, -2.1] },
      ],
    },
    {
      id: `${p}-master`,
      number: '02',
      name: 'Master bedroom',
      subtitle: 'Onyx feature wall · Corner view',
      floorId,
      cameraPosition: [0, 1.6, 2.6],
      defaultYaw: 0.12,
      defaultPitch: -0.04,
      accentColor: '#2E7D6F',
      hotspots: [
        { id: `hs-${p}-mb-lv`, targetRoomId: `${p}-living`, label: 'Living room', position: [-2.1, 1.4, -2.0] },
        { id: `hs-${p}-mb-sb`, targetRoomId: `${p}-spa`, label: 'Spa bath', position: [2.1, 1.4, -2.2] },
      ],
    },
    {
      id: `${p}-kitchen`,
      number: '03',
      name: 'Kitchen & dining',
      subtitle: 'Calacatta island · Walnut joinery',
      floorId,
      cameraPosition: [0, 1.62, 2.6],
      defaultYaw: -0.08,
      defaultPitch: -0.04,
      accentColor: '#C19A45',
      hotspots: [
        { id: `hs-${p}-kd-lv`, targetRoomId: `${p}-living`, label: 'Living room', position: [2.15, 1.4, -1.9] },
        { id: `hs-${p}-kd-gs`, targetRoomId: `${p}-guest`, label: 'Guest suite', position: [-2.1, 1.4, -2.2] },
      ],
    },
    {
      id: `${p}-guest`,
      number: '04',
      name: 'Guest suite',
      subtitle: 'Private retreat · Park outlook',
      floorId,
      cameraPosition: [0, 1.6, 2.5],
      defaultYaw: 0.05,
      defaultPitch: -0.04,
      accentColor: '#B57A4A',
      hotspots: [
        { id: `hs-${p}-gs-kd`, targetRoomId: `${p}-kitchen`, label: 'Kitchen & dining', position: [-2.05, 1.4, -1.9] },
        { id: `hs-${p}-gs-sb`, targetRoomId: `${p}-spa`, label: 'Spa bath', position: [2.05, 1.4, -1.9] },
      ],
    },
    {
      id: `${p}-spa`,
      number: '05',
      name: 'Spa bath',
      subtitle: 'Veined marble · Double vanity',
      floorId,
      cameraPosition: [0, 1.58, 2.4],
      defaultYaw: 0,
      defaultPitch: -0.03,
      accentColor: '#C19A45',
      hotspots: [
        { id: `hs-${p}-sb-mb`, targetRoomId: `${p}-master`, label: 'Master bedroom', position: [-2.0, 1.42, -2.1] },
        { id: `hs-${p}-sb-lv`, targetRoomId: `${p}-living`, label: 'Living room', position: [2.1, 1.42, -2.6] },
      ],
    },
  ];
}

function buildPenthouseRooms(floorId: string): RoomData[] {
  const p = floorId.toLowerCase();
  return [
    {
      id: `${p}-grand-salon`,
      number: '01',
      name: 'Grand salon',
      subtitle: 'Sculptural salon · Horizon table',
      floorId,
      cameraPosition: [0, 1.65, 2.8],
      defaultYaw: 0,
      defaultPitch: -0.05,
      accentColor: '#C86D3B',
      hotspots: [
        { id: `hs-${p}-gs-ss`, targetRoomId: `${p}-sky-spa`, label: 'Sky spa', position: [2.25, 1.4, -1.9] },
        { id: `hs-${p}-gs-dg`, targetRoomId: `${p}-dining`, label: 'Dining gallery', position: [-2.15, 1.4, -1.8] },
        { id: `hs-${p}-gs-ps`, targetRoomId: `${p}-suite`, label: 'Private suite', position: [0.1, 1.45, -3.6] },
      ],
    },
    {
      id: `${p}-sky-spa`,
      number: '02',
      name: 'Sky spa',
      subtitle: 'Private pool · Horizon deck',
      floorId,
      cameraPosition: [0, 1.65, 2.6],
      defaultYaw: 0.15,
      defaultPitch: -0.06,
      accentColor: '#3B9A9C',
      hotspots: [
        { id: `hs-${p}-ss-gs`, targetRoomId: `${p}-grand-salon`, label: 'Grand salon', position: [-2.1, 1.4, -1.7] },
        { id: `hs-${p}-ss-ps`, targetRoomId: `${p}-suite`, label: 'Private suite', position: [2.05, 1.4, -2.0] },
      ],
    },
    {
      id: `${p}-dining`,
      number: '03',
      name: 'Dining gallery',
      subtitle: 'Sculptural marble · Private dining',
      floorId,
      cameraPosition: [0, 1.62, 2.7],
      defaultYaw: -0.1,
      defaultPitch: -0.04,
      accentColor: '#D4733D',
      hotspots: [
        { id: `hs-${p}-dg-gs`, targetRoomId: `${p}-grand-salon`, label: 'Grand salon', position: [2.1, 1.4, -1.7] },
        { id: `hs-${p}-dg-ps`, targetRoomId: `${p}-suite`, label: 'Private suite', position: [-2.0, 1.4, -2.2] },
      ],
    },
    {
      id: `${p}-suite`,
      number: '04',
      name: 'Private suite',
      subtitle: 'Corner sanctuary · Walk-in dressing',
      floorId,
      cameraPosition: [0, 1.6, 2.6],
      defaultYaw: 0.08,
      defaultPitch: -0.04,
      accentColor: '#C19A45',
      hotspots: [
        { id: `hs-${p}-ps-gs`, targetRoomId: `${p}-grand-salon`, label: 'Grand salon', position: [-2.0, 1.4, -1.9] },
        { id: `hs-${p}-ps-ss`, targetRoomId: `${p}-sky-spa`, label: 'Sky spa', position: [2.1, 1.4, -1.8] },
      ],
    },
  ];
}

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
    rooms: buildPenthouseRooms('PH20'),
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
    rooms: buildPenthouseRooms('PH19'),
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
    rooms: buildResidenceRooms('16A', 'Curved skyline glazing'),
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
    rooms: buildResidenceRooms('15B', 'Warm timber & cream stone'),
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
    rooms: buildResidenceRooms('14B', 'Curved glazing · Fire lounge'),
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
    rooms: buildResidenceRooms('12A', 'Lakeside daylight aspect'),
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
    rooms: buildResidenceRooms('11B', 'Open lounge & dining'),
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
    rooms: buildResidenceRooms('09A', 'Garden canopy outlook'),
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
    rooms: buildResidenceRooms('06B', 'Palm canopy terrace'),
  },
];

export const ARRIVAL_SPOTS: ArrivalSpot[] = [
  {
    id: 'entrance',
    label: 'Entrance',
    subtitle: 'Double-height lobby',
    cameraPosition: [10.4, 2.95, 26.2],
    cameraTarget: [-0.6, 2.85, 10.2],
    mobileCameraPosition: [6.8, 2.8, 28.5],
    mobileCameraTarget: [-0.6, 2.9, 10.2],
  },
  {
    id: 'fountain',
    label: 'Fountain court',
    subtitle: 'Drop-off by the water',
    cameraPosition: [18.5, 5.2, 54.5],
    cameraTarget: [-0.6, 2.5, 25.5],
    mobileCameraPosition: [6.8, 6.8, 55.5],
    mobileCameraTarget: [-0.6, 2.6, 25.5],
  },
  {
    id: 'porte-cochere',
    label: 'Porte-cochère',
    subtitle: 'Private drive-in',
    cameraPosition: [-21.0, 4.2, 36.5],
    cameraTarget: [2.4, 3.2, 13.5],
    mobileCameraPosition: [-15.8, 4.4, 42.5],
    mobileCameraTarget: [1.8, 3.6, 14.0],
  },
];

export function getUnitById(id: string): ResidenceUnit {
  return RESIDENCE_UNITS.find((u) => u.id === id) ?? RESIDENCE_UNITS.find((u) => u.id === '14B')!;
}
