import { ArrowLeft, ArrowRight } from 'lucide-react';
import { getUnitById } from '../../config/site';
import { useAppStore } from '../../store/useAppStore';

export function FloorDetailCard() {
  const viewMode = useAppStore((s) => s.viewMode);
  const selectedFloorId = useAppStore((s) => s.selectedFloorId);
  const enterRoom = useAppStore((s) => s.enterRoom);
  const openBooking = useAppStore((s) => s.openBooking);
  const goHome = useAppStore((s) => s.goHome);

  if (viewMode !== 'cutaway') return null;

  const unit = getUnitById(selectedFloorId);

  return (
    <aside className="pointer-events-none fixed inset-x-3 bottom-3 z-20 flex select-none justify-center sm:inset-x-auto sm:bottom-auto sm:left-5 sm:top-[76px] sm:block sm:w-[320px]">
      <div className="glass-panel pointer-events-auto max-h-[46vh] w-full max-w-[420px] overflow-y-auto rounded-3xl p-4 sm:max-h-[calc(100vh-110px)] sm:p-5">
        {/* Top row: eyebrow + back arrow */}
        <div className="flex items-center justify-between gap-2">
          <p className="label-micro text-[#C19A45]">
            {unit.category === 'penthouse' ? 'Crown Penthouse' : `Residence · Tower ${unit.tower === 'south' ? 'S' : 'N'}`}
          </p>
          <button
            type="button"
            onClick={goHome}
            aria-label="Back to tower view"
            className="flex items-center gap-1 rounded-full border border-[#F2EDE3]/18 bg-[#F2EDE3]/5 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#F2EDE3]/80 transition-colors hover:bg-[#F2EDE3]/15 hover:text-[#F2EDE3]"
          >
            <ArrowLeft className="h-3 w-3" />
            Tower
          </button>
        </div>

        {/* Unit number & serif title */}
        <div className="mt-2 flex items-baseline gap-2.5">
          <h2 className="font-serif text-[32px] font-normal leading-none text-[#F2EDE3] sm:text-[36px]">
            {unit.unit}
          </h2>
          <span className="font-serif text-[20px] italic leading-none text-[#F2EDE3]/80 sm:text-[22px]">
            {unit.name}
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
            {unit.rooms.map((room) => (
              <button
                key={room.id}
                type="button"
                onClick={() => enterRoom(room.id)}
                className="group flex items-center justify-between gap-2 rounded-full border border-[#F2EDE3]/14 bg-[#F2EDE3]/5 px-3 py-1.5 text-left transition-colors hover:border-[#C19A45]/60 hover:bg-[#F2EDE3]/12 sm:w-full sm:rounded-xl sm:px-3 sm:py-2"
              >
                <span className="flex items-center gap-2">
                  <span className="text-[10px] font-medium tabular-nums text-[#C19A45]">
                    {room.number}
                  </span>
                  <span className="text-[12px] font-medium text-[#F2EDE3]/90 group-hover:text-[#F2EDE3]">
                    {room.name}
                  </span>
                </span>
                <ArrowRight className="hidden h-3.5 w-3.5 text-[#F2EDE3]/40 transition-transform group-hover:translate-x-0.5 group-hover:text-[#C19A45] sm:block" />
              </button>
            ))}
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
