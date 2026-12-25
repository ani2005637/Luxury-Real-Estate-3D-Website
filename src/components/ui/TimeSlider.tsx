import { Moon, Sun } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { formatTimeLabel } from '../../utils/timeOfDay';

export function TimeSlider() {
  const viewMode = useAppStore((s) => s.viewMode);
  const webglUnavailable = useAppStore((s) => s.webglUnavailable);
  const timeOfDay = useAppStore((s) => s.timeOfDay);
  const setTimeOfDay = useAppStore((s) => s.setTimeOfDay);

  if (webglUnavailable || (viewMode !== 'exterior' && viewMode !== 'arrival')) return null;

  // Map 6:00 AM .. 24:00 (Midnight) to 0..100% slider range for intuitive day-to-night sweep
  const minHour = 6;
  const maxHour = 23.75;
  const clamped = Math.min(maxHour, Math.max(minHour, timeOfDay));
  const pct = ((clamped - minHour) / (maxHour - minHour)) * 100;
  const label = formatTimeLabel(timeOfDay);

  return (
    <div
      className={`pointer-events-none fixed bottom-5 z-20 flex select-none px-4 ${
        viewMode === 'arrival'
          ? 'inset-x-0 justify-center xl:inset-x-auto xl:right-6 xl:justify-end xl:px-0'
          : 'inset-x-0 justify-center sm:bottom-6'
      }`}
    >
      <div
        className={`glass-panel pointer-events-auto relative w-full rounded-full px-4 py-3 ${
          viewMode === 'arrival'
            ? 'max-w-[330px] xl:w-[276px]'
            : 'max-w-[330px] sm:max-w-[390px] sm:px-5 sm:py-3.5'
        }`}
      >
        <div className="flex items-center gap-3">
          <Sun className="h-4 w-4 shrink-0 text-[#E5C170]" strokeWidth={1.9} />

          <div className="relative flex flex-1 items-center">
            {/* Floating time bubble locked pixel-perfectly above the thumb */}
            <div
              className="pointer-events-none absolute -top-11 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#F2EDE3] px-2.5 py-1 text-[10px] font-semibold tracking-[0.06em] text-[#14213D] shadow-[0_6px_16px_rgba(0,0,0,0.3)] sm:-top-12 sm:px-3 sm:text-[11px]"
              style={{ left: `${pct}%` }}
            >
              {label}
            </div>

            <div className="h-[3px] w-full overflow-hidden rounded-full bg-[#F2EDE3]/20">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#E5C170] via-[#F2EDE3] to-[#C19A45]"
                style={{ width: `${pct}%` }}
              />
            </div>

            <div
              className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-[#14213D] bg-[#F2EDE3] shadow-[0_0_12px_rgba(242,237,227,0.85)]"
              style={{ left: `${pct}%` }}
            />

            <input
              type="range"
              aria-label="Time of day"
              min={minHour}
              max={maxHour}
              step={0.05}
              value={clamped}
              onChange={(e) => setTimeOfDay(parseFloat(e.target.value))}
              className="absolute inset-x-0 top-1/2 h-11 w-full -translate-y-1/2 cursor-pointer touch-none opacity-0"
            />
          </div>

          <Moon className="h-4 w-4 shrink-0 text-[#F2EDE3]/80" strokeWidth={1.8} />
        </div>
      </div>
    </div>
  );
}
