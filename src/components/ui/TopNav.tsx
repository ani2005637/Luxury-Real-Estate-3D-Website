import { useAppStore } from '../../store/useAppStore';
import { SITE_CONFIG } from '../../config/site';

export function TopNav() {
  const viewMode = useAppStore((s) => s.viewMode);
  const selectedFloorId = useAppStore((s) => s.selectedFloorId);
  const selectFloor = useAppStore((s) => s.selectFloor);
  const goToArrival = useAppStore((s) => s.goToArrival);
  const goHome = useAppStore((s) => s.goHome);
  const openBooking = useAppStore((s) => s.openBooking);

  const isPenthouseActive =
    (viewMode === 'cutaway' || viewMode === 'room') &&
    selectedFloorId === SITE_CONFIG.defaultPenthouseId;
  const isResidencesActive =
    viewMode === 'exterior' ||
    ((viewMode === 'cutaway' || viewMode === 'room') &&
      selectedFloorId !== SITE_CONFIG.defaultPenthouseId);
  const isArrivalActive = viewMode === 'arrival';

  const linkClass = (active: boolean) =>
    `relative whitespace-nowrap px-2 py-1 text-[12px] sm:text-[13px] font-medium tracking-[0.02em] transition-colors ${
      active
        ? 'text-[#14213D]'
        : 'text-[#14213D]/60 hover:text-[#14213D]'
    }`;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex select-none justify-center px-3 pt-3 sm:px-6 sm:pt-4">
      <nav
        aria-label="Primary"
        className="pointer-events-auto flex items-center gap-2 rounded-full border border-[#14213D]/10 bg-white/95 px-2.5 py-2 shadow-[0_10px_32px_rgba(20,33,61,0.14)] backdrop-blur-md sm:gap-5 sm:px-5 sm:py-2"
      >
        <button
          type="button"
          onClick={goHome}
          className={`hidden sm:inline-flex ${linkClass(isResidencesActive)}`}
        >
          Residences
          {isResidencesActive && (
            <span className="absolute inset-x-2 -bottom-0.5 h-[1.5px] rounded-full bg-[#C19A45]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => selectFloor(SITE_CONFIG.defaultPenthouseId, true)}
          className={linkClass(isPenthouseActive)}
        >
          Penthouse
          {isPenthouseActive && (
            <span className="absolute inset-x-2 -bottom-0.5 h-[1.5px] rounded-full bg-[#C19A45]" />
          )}
        </button>

        <span className="hidden h-4 w-[1px] bg-[#14213D]/12 sm:inline-block" aria-hidden="true" />

        <button
          type="button"
          onClick={() => goToArrival('fountain')}
          className={linkClass(isArrivalActive)}
        >
          Arrival
          {isArrivalActive && (
            <span className="absolute inset-x-2 -bottom-0.5 h-[1.5px] rounded-full bg-[#C19A45]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => openBooking()}
          className="ml-1 whitespace-nowrap rounded-full bg-[#14213D] px-4 py-2 text-[12px] font-medium tracking-[0.02em] text-[#F2EDE3] shadow-[0_4px_14px_rgba(20,33,61,0.28)] transition-all hover:bg-[#1E2F54] active:scale-[0.98] sm:ml-2 sm:px-5 sm:py-2 sm:text-[13px]"
        >
          <span className="sm:hidden">Book</span>
          <span className="hidden sm:inline">Book a viewing</span>
        </button>
      </nav>
    </header>
  );
}
