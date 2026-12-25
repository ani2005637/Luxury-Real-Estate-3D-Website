import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { getUnitById } from '../../config/site';
import { useAppStore } from '../../store/useAppStore';

export function RoomTourUI() {
  const viewMode = useAppStore((s) => s.viewMode);
  const selectedFloorId = useAppStore((s) => s.selectedFloorId);
  const activeRoomId = useAppStore((s) => s.activeRoomId);
  const headingDeg = useAppStore((s) => s.roomHeadingDeg);
  const enterRoom = useAppStore((s) => s.enterRoom);
  const exitRoom = useAppStore((s) => s.exitRoom);
  const stepRoom = useAppStore((s) => s.stepRoom);
  const openBooking = useAppStore((s) => s.openBooking);
  const [fadingIn, setFadingIn] = useState(false);

  // Brief smooth fade transition when switching between rooms
  useEffect(() => {
    if (viewMode !== 'room') return;
    setFadingIn(true);
    const t = window.setTimeout(() => setFadingIn(false), 45);
    return () => window.clearTimeout(t);
  }, [viewMode, activeRoomId]);

  // Keyboard support: ArrowLeft / ArrowRight switch rooms, Escape returns to floor cutaway
  useEffect(() => {
    if (viewMode !== 'room') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') stepRoom(-1);
      else if (e.key === 'ArrowRight') stepRoom(1);
      else if (e.key === 'Escape') exitRoom();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [viewMode, stepRoom, exitRoom]);

  if (viewMode !== 'room') return null;

  const unit = getUnitById(selectedFloorId);
  const room = unit.rooms.find((r) => r.id === activeRoomId) ?? unit.rooms[0];

  return (
    <div className="pointer-events-none fixed inset-0 z-20 select-none">
      {/* Subtle cinematic crossfade overlay on room switch */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 bg-[#17130F] transition-opacity duration-300 ease-out ${
          fadingIn ? 'opacity-70' : 'opacity-0'
        }`}
      />
      {/* Top-left compass with degrees & unit context */}
      <div className="pointer-events-auto fixed left-4 top-[72px] flex items-center gap-3 sm:left-6 xl:top-5">
        <div className="glass-panel relative flex h-12 w-12 items-center justify-center rounded-full sm:h-14 sm:w-14">
          <div
            className="absolute inset-1.5 rounded-full border border-[#F2EDE3]/20"
            style={{ transform: `rotate(${-headingDeg}deg)` }}
          >
            <span className="absolute left-1/2 top-0 h-2 w-[2px] -translate-x-1/2 -translate-y-0.5 rounded-full bg-[#C19A45]" />
          </div>
          <span className="text-[11px] font-semibold tabular-nums text-[#F2EDE3] sm:text-[12px]">
            {headingDeg}°
          </span>
        </div>

        <div className="rounded-full bg-black/45 px-2.5 py-1 backdrop-blur-md sm:px-3">
          <p className="label-micro whitespace-nowrap text-[#F2EDE3]/90">
            Inside {unit.unit}
          </p>
        </div>
      </div>

      {/* Top-right close (X) returning to floor cutaway */}
      <button
        type="button"
        onClick={exitRoom}
        aria-label="Exit room tour"
        className="glass-panel pointer-events-auto fixed right-4 top-[72px] flex h-11 w-11 items-center justify-center rounded-full text-[#F2EDE3] transition-colors hover:border-[#C19A45]/60 hover:bg-[#17130F] sm:right-6 sm:top-5"
      >
        <X className="h-4 w-4 sm:h-5 sm:w-5" />
      </button>

      {/* Left & right room stepper arrows (44px accessible touch targets) */}
      {unit.rooms.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => stepRoom(-1)}
            aria-label="Previous room"
            className="glass-panel pointer-events-auto fixed left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-[#F2EDE3]/90 transition-all hover:scale-105 hover:border-[#C19A45]/60 sm:left-6"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => stepRoom(1)}
            aria-label="Next room"
            className="glass-panel pointer-events-auto fixed right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-[#F2EDE3]/90 transition-all hover:scale-105 hover:border-[#C19A45]/60 sm:right-6"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}

      {/* Subtle architectural edge vignette framing the interior room without darkening the center */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(16,13,10,0) 56%, rgba(16,13,10,0.34) 100%)',
        }}
      />
      {/* Refined bottom gradient scrim keeping room eyebrow, serif title & pills crisp over sunlit stone floors */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 h-64 bg-gradient-to-t from-black/80 via-black/42 to-transparent" />

      {/* Bottom: numbered room pills + large serif title + subtitle + CTA */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 flex flex-col gap-3 px-4 pb-5 sm:px-8 sm:pb-7">
        {/* Horizontal numbered room pills (scrollbar hidden) */}
        <div className="no-scrollbar pointer-events-auto flex items-center gap-2 overflow-x-auto pb-1">
          {unit.rooms.map((r) => {
            const active = r.id === room.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => enterRoom(r.id)}
                className={`flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-medium tracking-[0.02em] transition-all sm:text-[12px] ${
                  active
                    ? 'border-[#F2EDE3] bg-[#F2EDE3] text-[#14213D] shadow-lg'
                    : 'glass-panel border-[#F2EDE3]/18 text-[#F2EDE3]/85 hover:border-[#C19A45]/60'
                }`}
              >
                <span
                  className={`text-[10px] font-semibold tabular-nums ${
                    active ? 'text-[#C19A45]' : 'text-[#C19A45]/90'
                  }`}
                >
                  {r.number}
                </span>
                <span>{r.name}</span>
              </button>
            );
          })}
        </div>

        {/* Title row + Book CTA */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="label-micro mb-1 text-[#E5C170] drop-shadow-sm">
              {unit.unit} · {unit.name} · Room {room.number}
            </p>
            <h1 className="font-serif text-[36px] font-normal leading-none text-[#F2EDE3] drop-shadow-[0_4px_16px_rgba(0,0,0,0.45)] sm:text-[50px]">
              {room.name}
            </h1>
            <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-[#F2EDE3]/85 drop-shadow-sm">
              {room.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => openBooking(unit.id)}
            className="pointer-events-auto flex items-center gap-2 rounded-full bg-[#F2EDE3] px-5 py-2.5 text-[12px] font-semibold tracking-[0.04em] text-[#14213D] shadow-[0_10px_24px_rgba(0,0,0,0.35)] transition-all hover:bg-white active:scale-[0.98]"
          >
            <span className="uppercase tracking-[0.12em]">Book a viewing</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
