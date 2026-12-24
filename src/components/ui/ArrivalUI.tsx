import { ArrowLeft } from 'lucide-react';
import { ASSET_MANIFEST } from '../../config/assets';
import { ARRIVAL_SPOTS } from '../../config/site';
import { useAppStore } from '../../store/useAppStore';

export function ArrivalUI() {
  const viewMode = useAppStore((s) => s.viewMode);
  const activeSpot = useAppStore((s) => s.arrivalSpot);
  const hoveredSpot = useAppStore((s) => s.hoveredArrivalSpot);
  const setHoveredArrivalSpot = useAppStore((s) => s.setHoveredArrivalSpot);
  const setArrivalSpot = useAppStore((s) => s.setArrivalSpot);
  const goHome = useAppStore((s) => s.goHome);

  if (viewMode !== 'arrival') return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 select-none">
      {/* Readable bottom gradient scrim keeping ARRIVAL label and compact cards crisp over light paving */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 h-64 bg-gradient-to-t from-black/80 via-black/45 to-transparent" />

      {/* Bottom-left matched layout: round back button + ARRIVAL label + serif title above 3 compact cards */}
      <div className="pointer-events-none fixed inset-x-0 bottom-[102px] flex flex-col items-start gap-2.5 px-4 lg:bottom-5 lg:right-[330px] lg:px-6">
        <div className="pointer-events-auto flex items-center gap-3">
          <button
            type="button"
            onClick={goHome}
            aria-label="Back to tower"
            className="glass-panel flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F2EDE3]/20 text-[#F2EDE3] transition-colors hover:border-[#F2EDE3]/50 hover:bg-[#17130F]"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <div className="flex flex-col">
            <span className="text-[9px] font-medium uppercase leading-none tracking-[0.22em] text-[#F2EDE3]/70">
              Arrival
            </span>
            <h1 className="mt-0.5 font-serif text-[28px] font-normal leading-none text-[#F2EDE3] drop-shadow-md sm:text-[32px]">
              Arrival
            </h1>
          </div>
        </div>

        {/* Sideways-scrolling compact dark cards on mobile, single row on desktop */}
        <div className="no-scrollbar pointer-events-auto flex w-full max-w-full gap-2 overflow-x-auto pb-0.5 lg:overflow-visible">
          {ARRIVAL_SPOTS.map((spot, idx) => {
            const active = spot.id === activeSpot;
            const hovered = spot.id === hoveredSpot;
            const num = String(idx + 1);
            const thumbUrl = ASSET_MANIFEST.arrivalThumbs[spot.id];
            return (
              <button
                key={spot.id}
                type="button"
                onMouseEnter={() => setHoveredArrivalSpot(spot.id)}
                onMouseLeave={() => setHoveredArrivalSpot(null)}
                onClick={() => setArrivalSpot(spot.id)}
                className={`glass-panel group flex shrink-0 items-center gap-2.5 overflow-hidden rounded-xl p-1.5 pr-3 text-left transition-all ${
                  active || hovered
                    ? 'border-[#F2EDE3]/75 bg-[#17130F]/95 ring-1 ring-[#F2EDE3]/35'
                    : 'border-[#F2EDE3]/20 hover:border-[#F2EDE3]/45'
                }`}
              >
                <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded-lg bg-[#241f1a] sm:h-11 sm:w-16">
                  {thumbUrl && (
                    <img
                      src={thumbUrl}
                      alt={spot.label}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  )}
                  {/* Number badge positioned strictly at TOP LEFT of thumbnail */}
                  <span
                    className={`absolute left-1 top-1 flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-semibold leading-none tabular-nums shadow-sm ${
                      active
                        ? 'bg-[#F2EDE3] text-[#14213D]'
                        : 'bg-[#17130F]/90 text-[#F2EDE3]'
                    }`}
                  >
                    {num}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="whitespace-nowrap text-[11px] font-medium leading-tight text-[#F2EDE3] sm:text-[12px]">
                    {spot.label}
                  </p>
                  <p className="mt-0.5 whitespace-nowrap text-[9px] leading-tight text-[#F2EDE3]/65 sm:text-[10px]">
                    {spot.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
