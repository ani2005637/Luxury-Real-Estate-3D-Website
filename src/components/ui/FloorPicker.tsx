import { useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { RESIDENCE_UNITS, getUnitById, type AvailabilityStatus } from '../../config/site';
import { useAppStore } from '../../store/useAppStore';

const STATUS_META: Record<AvailabilityStatus, { label: string; dotClass: string }> = {
  available: { label: 'Available', dotClass: 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]' },
  reserved: { label: 'Reserved', dotClass: 'bg-[#C19A45] shadow-[0_0_8px_rgba(193,154,69,0.7)]' },
  sold: { label: 'Sold', dotClass: 'bg-[#8c857d]' },
};

export function FloorPicker() {
  const viewMode = useAppStore((s) => s.viewMode);
  const webglUnavailable = useAppStore((s) => s.webglUnavailable);
  const selectedFloorId = useAppStore((s) => s.selectedFloorId);
  const hoveredFloorId = useAppStore((s) => s.hoveredFloorId);
  const isOpen = useAppStore((s) => s.floorPickerOpen);
  const setOpen = useAppStore((s) => s.setFloorPickerOpen);
  const setHoveredFloor = useAppStore((s) => s.setHoveredFloor);
  const selectFloor = useAppStore((s) => s.selectFloor);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, setOpen]);

  // Show on exterior home view (and allow quick switching from cutaway on desktop)
  if (webglUnavailable || viewMode === 'room' || viewMode === 'arrival') return null;

  const selectedUnit = getUnitById(selectedFloorId);
  const penthouses = RESIDENCE_UNITS.filter((u) => u.category === 'penthouse');
  const residences = RESIDENCE_UNITS.filter((u) => u.category === 'residence');

  const renderRow = (u: typeof RESIDENCE_UNITS[number]) => {
    const isSelected = u.id === selectedFloorId;
    const isHovered = u.id === hoveredFloorId;
    return (
      <button
        key={u.id}
        type="button"
        onMouseEnter={() => setHoveredFloor(u.id)}
        onMouseLeave={() => setHoveredFloor(null)}
        onClick={() => selectFloor(u.id, true)}
        className={`flex min-h-[44px] w-full items-center justify-between rounded-xl px-3 py-2 text-left transition-colors ${
          isSelected
            ? 'bg-[#F2EDE3]/14 text-[#F2EDE3]'
            : isHovered
            ? 'bg-[#F2EDE3]/10 text-[#F2EDE3]'
            : 'text-[#F2EDE3]/80 hover:bg-[#F2EDE3]/10 hover:text-[#F2EDE3]'
        }`}
      >
        <div className="flex items-baseline gap-2.5 min-w-0">
          <span className="w-11 shrink-0 font-sans text-[12px] font-semibold tracking-[0.04em] text-[#C19A45]">
            {u.unit}
          </span>
          <span className="truncate font-serif text-[17px] leading-none text-[#F2EDE3]">
            {u.name}
          </span>
        </div>

        <div className="ml-3 flex shrink-0 items-center gap-2.5">
          <span className="text-[11px] tabular-nums text-[#F2EDE3]/60">
            {u.interiorArea} m²
          </span>
          <span
            className={`h-2 w-2 rounded-full ${STATUS_META[u.status].dotClass}`}
            title={STATUS_META[u.status].label}
          />
        </div>
      </button>
    );
  };

  return (
    <div
      className={`pointer-events-none fixed z-30 select-none ${
        viewMode === 'cutaway'
          ? 'right-5 top-[76px] hidden sm:block xl:top-5'
          : 'inset-x-0 bottom-[106px] flex flex-col-reverse items-center px-4 sm:inset-x-auto sm:bottom-auto sm:left-5 sm:top-[76px] sm:block sm:px-0 xl:top-5'
      }`}
    >
      {/* Trigger pill */}
      <button
        type="button"
        onClick={() => setOpen(!isOpen)}
        aria-expanded={isOpen}
        className="glass-panel pointer-events-auto flex min-h-[44px] items-center gap-3 rounded-full px-4 py-2.5 text-[#F2EDE3] transition-colors hover:border-[#C19A45]/50"
      >
        <span className="label-micro text-[#F2EDE3]/65">Choose a floor</span>
        <span className="font-sans text-[13px] font-semibold tracking-[0.04em] text-[#F2EDE3]">
          {selectedUnit.unit}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-[#C19A45] transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Dropdown panel */}
      {isOpen && (
        <div
          className={`glass-panel pointer-events-auto flex max-h-[calc(100dvh-225px)] w-[min(320px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl sm:max-h-[min(68dvh,calc(100dvh-145px))] ${
            viewMode === 'cutaway' ? 'ml-auto mt-2.5' : 'mb-2.5 sm:mb-0 sm:mt-2.5'
          }`}
        >
          <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto p-3">
            <p className="label-micro px-3 pb-1.5 pt-1 text-[#C19A45]">Penthouses</p>
            <div className="space-y-0.5">{penthouses.map(renderRow)}</div>

            <div className="my-2.5 h-[1px] bg-[#F2EDE3]/10" />

            <p className="label-micro px-3 pb-1.5 text-[#C19A45]">Residences</p>
            <div className="space-y-0.5">{residences.map(renderRow)}</div>
          </div>

          <div className="flex shrink-0 items-center justify-between border-t border-[#F2EDE3]/10 bg-black/20 px-4 py-2.5">
            {(['available', 'reserved', 'sold'] as const).map((status) => (
              <div key={status} className="flex items-center gap-1.5">
                <span className={`h-2 w-2 rounded-full ${STATUS_META[status].dotClass}`} />
                <span className="text-[10px] uppercase tracking-[0.14em] text-[#F2EDE3]/60">
                  {STATUS_META[status].label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
