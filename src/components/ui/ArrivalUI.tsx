import { ArrowLeft } from 'lucide-react';
import { ASSET_MANIFEST } from '../../config/assets';
import { ARRIVAL_SPOTS } from '../../config/site';
import { useAppStore } from '../../store/useAppStore';

export function ArrivalUI() {
  const viewMode = useAppStore((s) => s.viewMode);
  const activeSpot = useAppStore((s) => s.arrivalSpot);
  const setArrivalSpot = useAppStore((s) => s.setArrivalSpot);
  const goHome = useAppStore((s) => s.goHome);

  if (viewMode !== 'arrival') return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 select-none">
      {/* Bottom gradient scrim keeping title & cards crisp without hiding the fountain */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/85 via-black/45 to-transparent" />

      {/* Top-left quick return to exterior tower */}
      <button
        type="button"
        onClick={goHome}
        className="glass-panel pointer-events-auto fixed left-4 top-[72px] flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#F2EDE3]/90 transition-colors hover:border-[#C19A45]/60 sm:left-6 xl:top-5"
      >
        <ArrowLeft className="h-3.5 w-3.5 text-[#C19A45]" />
        <span>Tower</span>
      </button>

      {/* Bottom-left matched layout: Arrival title above 3 crisp unclipped cards (desktop sits clear of bottom-right TimeSlider!) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-[106px] flex flex-col items-start gap-2 px-4 lg:bottom-5 lg:right-[330px] lg:px-6">
        <div className="flex items-baseline gap-2.5 whitespace-nowrap">
          <h1 className="font-serif text-[28px] font-normal leading-none text-[#F2EDE3] drop-shadow-md sm:text-[34px]">
            Arrival
          </h1>
          <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#C19A45] whitespace-nowrap">
            Ground level · Drop-off
          </span>
        </div>

        <div className="no-scrollbar pointer-events-auto flex w-full max-w-full gap-2 overflow-x-auto pb-0.5 lg:overflow-visible">
          {ARRIVAL_SPOTS.map((spot) => {
            const active = spot.id === activeSpot;
            const thumbUrl = ASSET_MANIFEST.arrivalThumbs[spot.id];
            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => setArrivalSpot(spot.id)}
                className={`glass-panel group flex shrink-0 items-center gap-2 overflow-hidden rounded-2xl p-1.5 pr-3 text-left transition-all ${
                  active
                    ? 'border-[#C19A45] bg-[#17130F]/95 ring-1 ring-[#C19A45]/50'
                    : 'border-[#F2EDE3]/18 hover:border-[#F2EDE3]/45'
                }`}
              >
                <div className="h-10 w-12 shrink-0 overflow-hidden rounded-xl bg-[#2a241d] shadow-inner sm:h-11 sm:w-14">
                  {thumbUrl && (
                    <img
                      src={thumbUrl}
                      alt={spot.label}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="whitespace-nowrap text-[11px] font-medium text-[#F2EDE3] sm:text-[12px]">
                    {spot.label}
                  </p>
                  <p className="whitespace-nowrap text-[9px] text-[#F2EDE3]/65 sm:text-[10px]">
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
