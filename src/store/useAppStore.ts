import { create } from 'zustand';
import { SITE_CONFIG, getUnitById } from '../config/site';

export type ViewMode = 'exterior' | 'cutaway' | 'room' | 'arrival';
export type ArrivalSpotId = 'entrance' | 'fountain' | 'porte-cochere';

interface AppState {
  isLoading: boolean;
  viewMode: ViewMode;
  selectedFloorId: string;
  hoveredFloorId: string | null;
  hoveredRoomId: string | null;
  hoveredArrivalSpot: ArrivalSpotId | null;
  arrivalIndicatorShown: boolean;
  floorPickerOpen: boolean;
  activeRoomId: string | null;
  timeOfDay: number; // 0..24
  arrivalSpot: ArrivalSpotId;
  bookingOpen: boolean;
  bookingUnitId: string;
  roomHeadingDeg: number;
  resetSignal: number;
  webglUnavailable: boolean;

  setLoading: (loading: boolean) => void;
  setViewMode: (mode: ViewMode) => void;
  selectFloor: (floorId: string, openCutaway?: boolean) => void;
  setHoveredFloor: (floorId: string | null) => void;
  setHoveredRoom: (roomId: string | null) => void;
  setHoveredArrivalSpot: (spot: ArrivalSpotId | null) => void;
  setFloorPickerOpen: (open: boolean) => void;
  enterRoom: (roomId: string) => void;
  exitRoom: () => void;
  stepRoom: (direction: -1 | 1) => void;
  setTimeOfDay: (hour: number) => void;
  goToArrival: (spot?: ArrivalSpotId) => void;
  setArrivalSpot: (spot: ArrivalSpotId) => void;
  openBooking: (unitId?: string) => void;
  closeBooking: () => void;
  setRoomHeadingDeg: (deg: number) => void;
  setWebglUnavailable: (unavailable: boolean) => void;
  goHome: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  isLoading: true,
  viewMode: 'exterior',
  selectedFloorId: SITE_CONFIG.defaultFloorId,
  hoveredFloorId: null,
  hoveredRoomId: null,
  hoveredArrivalSpot: null,
  arrivalIndicatorShown: false,
  floorPickerOpen: false,
  activeRoomId: null,
  timeOfDay: SITE_CONFIG.defaultTimeOfDay,
  arrivalSpot: 'fountain',
  bookingOpen: false,
  bookingUnitId: SITE_CONFIG.defaultFloorId,
  roomHeadingDeg: 0,
  resetSignal: 0,
  webglUnavailable: false,

  setLoading: (isLoading) => set({ isLoading }),

  setViewMode: (viewMode) => set({ viewMode }),

  selectFloor: (floorId, openCutaway = true) =>
    set({
      selectedFloorId: floorId,
      hoveredFloorId: null,
      floorPickerOpen: false,
      activeRoomId: null,
      bookingUnitId: floorId,
      viewMode: openCutaway ? 'cutaway' : 'exterior',
    }),

  setHoveredFloor: (hoveredFloorId) => set({ hoveredFloorId }),

  setHoveredRoom: (hoveredRoomId) => set({ hoveredRoomId }),

  setHoveredArrivalSpot: (hoveredArrivalSpot) => set({ hoveredArrivalSpot }),

  setFloorPickerOpen: (floorPickerOpen) => set({ floorPickerOpen }),

  enterRoom: (roomId) =>
    set({
      activeRoomId: roomId,
      viewMode: 'room',
      floorPickerOpen: false,
    }),

  exitRoom: () =>
    set({
      activeRoomId: null,
      viewMode: 'cutaway',
    }),

  stepRoom: (direction) => {
    const { selectedFloorId, activeRoomId } = get();
    const unit = getUnitById(selectedFloorId);
    if (!unit.rooms.length) return;
    const idx = Math.max(
      0,
      unit.rooms.findIndex((r) => r.id === activeRoomId)
    );
    const nextIdx = (idx + direction + unit.rooms.length) % unit.rooms.length;
    set({ activeRoomId: unit.rooms[nextIdx].id });
  },

  setTimeOfDay: (timeOfDay) => set({ timeOfDay: Math.max(0, Math.min(24, timeOfDay)) }),

  goToArrival: (spot) =>
    set((state) => ({
      viewMode: 'arrival',
      arrivalSpot: spot ?? state.arrivalSpot,
      arrivalIndicatorShown: false,
      floorPickerOpen: false,
      hoveredFloorId: null,
      hoveredArrivalSpot: null,
      activeRoomId: null,
    })),

  setArrivalSpot: (arrivalSpot) =>
    set({ arrivalSpot, arrivalIndicatorShown: true }),

  openBooking: (unitId) =>
    set((state) => ({
      bookingOpen: true,
      bookingUnitId: unitId ?? state.selectedFloorId,
      floorPickerOpen: false,
    })),

  closeBooking: () => set({ bookingOpen: false }),

  setRoomHeadingDeg: (roomHeadingDeg) => set({ roomHeadingDeg }),

  setWebglUnavailable: (webglUnavailable) => set({ webglUnavailable }),

  goHome: () =>
    set((state) => ({
      viewMode: 'exterior',
      floorPickerOpen: false,
      hoveredFloorId: null,
      activeRoomId: null,
      resetSignal: state.resetSignal + 1,
    })),
}));
