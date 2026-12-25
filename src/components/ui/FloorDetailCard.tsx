import { ArrowLeft, ArrowRight } from 'lucide-react';
import { getUnitById, type AvailabilityStatus } from '../../config/site';
import { useAppStore } from '../../store/useAppStore';

const STATUS_BADGE: Record<AvailabilityStatus, { label: string; dot: string }> = {
  available: { label: 'Available', dot: 'bg-emerald-400' },
  reserved: { label: 'Reserved', dot: 'bg-[#C19A45]' },
  sold: { label: 'Sold', dot: 'bg-[#8c857d]' },
};

export function FloorDetailCard() {
  const viewMode = useAppStore((s) => s.viewMode);
  const selectedFloorId = useAppStore((s) => s.selectedFloorId);
  const hoveredRoomId = useAppStore((s) => s.hoveredRoomId);
  const setHoveredRoom = useAppStore((s) => s.setHoveredRoom);
  const enterRoom = useAppStore((s) => s.enterRoom);
  const openBooking = useAppStore((s) => s.openBooking);
  const goHome = useAppStore((s) => s.goHome);

  if (viewMode !== 'cutaway') return null;

  const unit = getUnitById(selectedFloorId);

  return (
    <aside className="pointer-events-none fixed inset-x-3 bottom-3 z-20 flex select-none justify-center sm:inset-x-auto sm:bottom-auto sm:left-5 sm:top-[76px] sm:block sm:w-[320px]">
      <div className="glass-panel no-scrollbar pointer-events-auto max-h-[46dvh] w-full max-w-[420px] overflow-y-auto rounded-3xl p-4 sm:max-h-[calc(100dvh-110px)] sm:p-5">
        {/* Top row: eyebrow + back arrow (no truncation on 390px mobile) */}
        <div className="flex items-center justify-between gap-2">
          <p className="label-micro whitespace-nowrap text-[#C19A45]">
            {unit.category === 'penthouse' ? 'Crown Penthouse' : `Residence · Tower ${unit.tower === 'south' ? 'S' : 'N'}`}
          </p>
          <button
            type="button"
            onClick={goHome}
            aria-label="Back to tower view"
            className="flex min-h-[36px] shrink-0 items-center gap-1 rounded-full border border-[#F2EDE3]/18 bg-[#F2EDE3]/5 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#F2EDE3]/85 transition-colors hover:bg-[#F2EDE3]/15 hover:text-[#F2EDE3]"
          >
            <ArrowLeft className="h-3 w-3" />
            Tower
          </button>
        </div>

        {/* Unit number, serif title & real availability status badge */}
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2.5">
            <h2 className="font-serif text-[32px] font-normal leading-none text-[#F2EDE3] sm:text-[36px]">
              {unit.unit}
            </h2>
            <span className="font-serif text-[20px] italic leading-none text-[#F2EDE3]/80 sm:text-[22px]">
              {unit.name}
            </span>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#F2EDE3]/15 bg-black/25 px-2.5 py-0.5 text-[9px] font-medium uppercase tracking-[0.12em] text-[#F2EDE3]/85">
            <span className={`h-1.5 w-1.5 rounded-full ${STATUS_BADGE[unit.status].dot}`} />
            {STATUS_BADGE[unit.status].label}
          </span>
        </div>

        {/* Key metrics grid */}
        <div className="mt-4 grid grid-cols-4 gap-2 border-y border-[#F2EDE3]/12 py-3 sm:grid-cols-2 sm:gap-y-3">
          <div>
            <p className="text-[9px] font-medium uppercase tracking-[0.16em] text-[#F2EDE3]/50">
              Interior
            </p>
            <p className="mt-0.5 text-[13px] font-medium tabular-nums text-[#F2EDE3] sm:text-[14px]">
              {unit.interiorArea} m²
            </p>
          </div>
          <div>
            <p className="text-[9px] font-medium uppercase tracking-[0.16em] text-[#F2EDE3]/50">
              Terrace
            </p>
            <p className="mt-0.5 text-[13px] font-medium tabular-nums text-[#F2EDE3] sm:text-[14px]">
              {unit.terraceArea} m²
            </p>
          </div>
          <div>
            <p className="text-[9px] font-medium uppercase tracking-[0.16em] text-[#F2EDE3]/50">
              Bedrooms
            </p>
            <p className="mt-0.5 text-[13px] font-medium text-[#F2EDE3] sm:text-[14px]">
              {unit.bedrooms}
            </p>
          </div>
          <div>
            <p className="text-[9px] font-medium uppercase tracking-[0.16em] text-[#F2EDE3]/50">
              Height
            </p>
            <p className="mt-0.5 text-[13px] font-medium tabular-nums text-[#F2EDE3] sm:text-[14px]">
              {unit.heightMeters} m
            </p>
          </div>
        </div>

        {/* Numbered "Step inside" room tour links */}
        <div className="mt-3.5">
          <p className="label-micro mb-2 flex items-center gap-1.5 text-[#F2EDE3]/60">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#C19A45]" />
            Step inside
          </p>
          <div className="flex flex-wrap gap-1.5 sm:flex-col sm:gap-1">
            {unit.rooms.map((room) => {
              const highlighted = hoveredRoomId === room.id;
              return (
                <button
                  key={room.id}
                  type="button"
                  onMouseEnter={() => setHoveredRoom(room.id)}
                  onMouseLeave={() => setHoveredRoom(null)}
                  onClick={() => enterRoom(room.id)}
                  className={`group flex items-center justify-between gap-2 rounded-full border px-3 py-1.5 text-left transition-all sm:w-full sm:rounded-xl sm:px-3 sm:py-2 ${
                    highlighted
                      ? 'border-[#D4A84F] bg-[#D4A84F]/18 text-[#F2EDE3]'
                      : 'border-[#F2EDE3]/14 bg-[#F2EDE3]/5 hover:border-[#D4A84F]/65 hover:bg-[#F2EDE3]/12'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border text-[9px] font-semibold leading-none tabular-nums transition-colors ${
                        highlighted
                          ? 'border-[#F2EDE3] bg-[#F2EDE3] text-[#14213D]'
                          : 'border-[#F2EDE3]/28 bg-[#17130F]/85 text-[#F2EDE3]'
                      }`}
                    >
                      {room.number}
                    </span>
                    <span className="text-[12px] font-medium text-[#F2EDE3]/90 group-hover:text-[#F2EDE3]">
                      {room.name}
                    </span>
                  </span>
                  <ArrowRight className={`hidden h-3.5 w-3.5 transition-transform sm:block ${highlighted ? 'translate-x-0.5 text-[#D4A84F]' : 'text-[#F2EDE3]/40 group-hover:translate-x-0.5 group-hover:text-[#D4A84F]'}`} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Book a viewing CTA */}
        <button
          type="button"
          onClick={() => openBooking(unit.id)}
          className="mt-4 flex w-full items-center justify-between rounded-full bg-[#F2EDE3] px-5 py-2.5 text-[12px] font-semibold tracking-[0.02em] text-[#14213D] shadow-[0_8px_20px_rgba(0,0,0,0.28)] transition-all hover:bg-white active:scale-[0.99]"
        >
          <span>Book a viewing</span>
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#14213D] text-[#F2EDE3]">
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </button>
      </div>
    </aside>
  );
}
