import { useState } from 'react';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { ASSET_MANIFEST } from '../../config/assets';
import { RESIDENCE_UNITS, getUnitById } from '../../config/site';
import { useAppStore } from '../../store/useAppStore';

interface WebGLFallbackProps {
  reason?: string;
  onRetry?: () => void;
}

/**
 * Graceful non-WebGL / context-lost fallback keeping full property browsing,
 * room preview gallery, and enquiry booking usable on every device.
 */
export function WebGLFallback({ reason, onRetry }: WebGLFallbackProps) {
  const selectedFloorId = useAppStore((s) => s.selectedFloorId);
  const selectFloor = useAppStore((s) => s.selectFloor);
  const openBooking = useAppStore((s) => s.openBooking);
  const unit = getUnitById(selectedFloorId);
  const [roomIdx, setRoomIdx] = useState(0);

  const room = unit.rooms[roomIdx] ?? unit.rooms[0];
  const pano = ASSET_MANIFEST.panoramas[room.id]?.url ?? ASSET_MANIFEST.bookingPreviews[unit.id] ?? '/assets/preview-ph20.jpg';

  return (
    <div className="no-scrollbar flex h-full w-full flex-col overflow-y-auto bg-[#17130F] px-4 pb-10 pt-24 text-[#F2EDE3] sm:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F2EDE3]/14 bg-[#201a15] px-4 py-3">
          <div>
            <p className="label-micro text-[#C19A45]">Interactive Gallery Mode</p>
            <p className="mt-1 text-[13px] text-[#F2EDE3]/80">
              {reason ?? 'WebGL 3D view is unavailable on this device. Browse residences and rooms below.'}
            </p>
          </div>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#F2EDE3]/25 px-4 py-2 text-[12px] font-medium text-[#F2EDE3] hover:border-[#F2EDE3]/60"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry 3D
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.45fr_0.85fr]">
          <div className="overflow-hidden rounded-3xl border border-[#F2EDE3]/14 bg-[#1d1813]">
            <div className="relative aspect-[16/9] w-full overflow-hidden">
              <img src={pano} alt={`${unit.unit} ${room.name}`} className="h-full w-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="label-micro text-[#C19A45]">{unit.unit} · {room.number}</p>
                  <h2 className="font-serif text-[32px] leading-none text-[#F2EDE3]">{room.name}</h2>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-[#F2EDE3]/70">{room.subtitle}</p>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 p-4">
              {unit.rooms.map((r, i) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRoomIdx(i)}
                  className={`min-h-[44px] rounded-full border px-4 py-2 text-[12px] font-medium transition-colors ${
                    i === roomIdx
                      ? 'border-[#F2EDE3] bg-[#F2EDE3] text-[#14213D]'
                      : 'border-[#F2EDE3]/20 text-[#F2EDE3]/80 hover:border-[#F2EDE3]/50'
                  }`}
                >
                  {r.number} {r.name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-4 rounded-3xl border border-[#F2EDE3]/14 bg-[#1d1813] p-5">
            <div>
              <p className="label-micro text-[#C19A45]">Select residence</p>
              <div className="no-scrollbar mt-2 max-h-60 space-y-1 overflow-y-auto pr-1">
                {RESIDENCE_UNITS.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      selectFloor(u.id, false);
                      setRoomIdx(0);
                    }}
                    className={`flex min-h-[44px] w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[13px] transition-colors ${
                      u.id === unit.id
                        ? 'bg-[#F2EDE3]/15 text-[#F2EDE3]'
                        : 'text-[#F2EDE3]/75 hover:bg-[#F2EDE3]/10'
                    }`}
                  >
                    <span>
                      <strong className="mr-2 text-[#C19A45]">{u.unit}</strong>
                      <span className="font-serif text-[16px]">{u.name}</span>
                    </span>
                    <span className="text-[11px] text-[#F2EDE3]/55">{u.interiorArea} m²</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => openBooking(unit.id)}
              className="mt-auto inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#F2EDE3] px-5 py-3 text-[12px] font-semibold text-[#14213D] hover:bg-white"
            >
              Book a viewing
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
