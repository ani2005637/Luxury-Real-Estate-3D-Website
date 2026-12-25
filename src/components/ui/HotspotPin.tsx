interface HotspotPinProps {
  number: string;
  label: string;
  variant?: 'arrival' | 'dot' | 'room';
  isActive?: boolean;
  isHighlighted?: boolean;
  onClick: () => void;
  onHoverChange?: (hovering: boolean) => void;
}

/**
 * Round 3 compact architectural hotspot dot:
 * - Solid 26px desktop / 22px mobile circle inside a 44px accessible tap area (no gold-ring pulse).
 * - Active: cream (#F2EDE3) fill with dark (#14213D) number.
 * - Inactive: dark glass (#17130F/85) fill with cream (#F2EDE3) number.
 * - Arrival: small dark pill on the RIGHT with uppercase tracked text (e.g. 1 ENTRANCE).
 * - Cutaway ('dot'): dark tooltip above on hover/focus/tap without pushing the dot off-center.
 * - Room ('room'): compact dark pill on the right (desktop always visible; mobile on hover/tap).
 */
export function HotspotPin({
  number,
  label,
  variant = 'dot',
  isActive = false,
  isHighlighted = false,
  onClick,
  onHoverChange,
}: HotspotPinProps) {
  const lit = isActive || isHighlighted;

  const circleClasses = lit
    ? 'bg-[#F2EDE3] text-[#14213D] border border-[#F2EDE3] shadow-[0_6px_18px_rgba(0,0,0,0.42)]'
    : 'bg-[#17130F]/90 text-[#F2EDE3] border border-[#F2EDE3]/30 backdrop-blur-md shadow-[0_6px_16px_rgba(0,0,0,0.38)]';

  if (variant === 'arrival') {
    const show = isActive || isHighlighted;
    return (
      <button
        type="button"
        onClick={onClick}
        onMouseEnter={() => onHoverChange?.(true)}
        onMouseLeave={() => onHoverChange?.(false)}
        onFocus={() => onHoverChange?.(true)}
        onBlur={() => onHoverChange?.(false)}
        aria-label={label}
        className="group relative flex min-h-[44px] min-w-[44px] select-none items-center justify-center focus:outline-none"
      >
        {/* Minimal architectural pinpoint dot — hidden by default, fades in smoothly on hover/tap/selection */}
        <span
          className={`flex h-5 w-5 items-center justify-center rounded-full border border-[#F2EDE3]/55 bg-[#17130F]/35 backdrop-blur-sm transition-all duration-300 ease-out ${
            show ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
          }`}
        >
          <span className="h-2 w-2 rounded-full bg-[#F2EDE3] shadow-[0_0_10px_rgba(242,237,227,0.75)]" />
        </span>

        {/* Elegant compact location name — hidden by default, fades in smoothly on hover/tap/selection */}
        <span
          className={`pointer-events-none absolute left-[calc(50%+16px)] top-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border border-[#F2EDE3]/28 bg-[#17130F]/85 px-3 py-1.5 text-[10px] font-medium leading-none tracking-[0.12em] text-[#F2EDE3] shadow-[0_8px_24px_rgba(0,0,0,0.38)] backdrop-blur-md transition-all duration-300 ease-out ${
            show
              ? 'translate-x-0 opacity-100'
              : '-translate-x-1 opacity-0'
          }`}
        >
          {label}
        </span>
      </button>
    );
  }

  if (variant === 'room') {
    return (
      <button
        type="button"
        onClick={onClick}
        onMouseEnter={() => onHoverChange?.(true)}
        onMouseLeave={() => onHoverChange?.(false)}
        onFocus={() => onHoverChange?.(true)}
        onBlur={() => onHoverChange?.(false)}
        aria-label={`${number} ${label}`}
        className={`group relative flex min-h-[44px] min-w-[44px] select-none items-center justify-center transition-transform duration-200 ${
          lit ? 'z-20 scale-105' : 'hover:z-20 hover:scale-105'
        }`}
      >
        <span
          className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full text-[10px] font-semibold leading-none tabular-nums transition-colors sm:h-[26px] sm:w-[26px] sm:text-[11px] ${circleClasses}`}
        >
          {number}
        </span>

        <span
          className={`pointer-events-none absolute left-[calc(50%+17px)] top-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border border-[#F2EDE3]/25 bg-[#17130F]/90 px-2.5 py-1 text-[10px] font-medium leading-none tracking-[0.04em] text-[#F2EDE3] backdrop-blur-md transition-opacity duration-200 sm:left-[calc(50%+20px)] ${
            lit
              ? 'opacity-100'
              : 'opacity-0 group-hover:opacity-100 group-focus:opacity-100 sm:opacity-100'
          }`}
        >
          {label}
        </span>
      </button>
    );
  }

  // Cutaway dot: small dark 01..05 circle (cream when active), dark tooltip above on hover/tap
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => onHoverChange?.(true)}
      onMouseLeave={() => onHoverChange?.(false)}
      onFocus={() => onHoverChange?.(true)}
      onBlur={() => onHoverChange?.(false)}
      aria-label={`${number} ${label}`}
      className={`group relative flex min-h-[44px] min-w-[44px] select-none items-center justify-center transition-transform duration-200 ${
        lit ? 'z-20 scale-105' : 'hover:z-20 hover:scale-105'
      }`}
    >
      <span
        className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full text-[9px] font-semibold leading-none tabular-nums transition-colors sm:h-[26px] sm:w-[26px] sm:text-[10px] ${circleClasses}`}
      >
        {number}
      </span>

      <span
        className={`pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#F2EDE3]/25 bg-[#17130F]/95 px-2.5 py-1 text-[10px] font-medium leading-none tracking-[0.04em] text-[#F2EDE3] shadow-[0_8px_20px_rgba(0,0,0,0.42)] backdrop-blur-md transition-opacity duration-200 ${
          lit
            ? 'opacity-100'
            : 'opacity-0 group-hover:opacity-100 group-focus:opacity-100'
        }`}
      >
        {label}
      </span>
    </button>
  );
}
