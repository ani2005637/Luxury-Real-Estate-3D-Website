import { useEffect, useState } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import { ASSET_MANIFEST } from '../../config/assets';
import { RESIDENCE_UNITS, SITE_CONFIG, getUnitById } from '../../config/site';
import { useAppStore } from '../../store/useAppStore';

type SlotType = (typeof SITE_CONFIG.bookingSlots)[number];

interface FormErrors {
  fullName?: string;
  email?: string;
  date?: string;
}

function UnitPreviewBackdrop({ isPenthouse }: { isPenthouse: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="relative h-full w-full overflow-hidden bg-gradient-to-b from-[#2f455e] via-[#8d7660] to-[#1e1812]"
    >
      {/* Stylized sunlit panoramic horizon glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_28%,rgba(255,214,150,0.6),transparent_55%)]" />
      {/* Subtle architectural curved window mullions */}
      <div className="absolute inset-x-0 top-0 bottom-[38%] flex justify-around opacity-35">
        <div className="h-full w-[2px] bg-[#14100c]" />
        <div className="h-full w-[2px] bg-[#14100c]" />
        <div className="h-full w-[2px] bg-[#14100c]" />
      </div>
      {/* Soft distant skyline silhouettes */}
      <div className="absolute inset-x-0 bottom-[38%] flex items-end justify-between px-4 opacity-30">
        {[46, 72, 34, 88, 52, 66, 40, 78, 58].map((h, i) => (
          <div
            key={i}
            className="w-[8%] rounded-t-[2px] bg-[#1e2631]"
            style={{ height: `${h}px` }}
          />
        ))}
      </div>
      {/* Warm cream/walnut terrace deck foreground */}
      <div className="absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-[#1a140f] via-[#4a3625] to-[#b59c7d]/90" />
      {/* Subtle turquoise infinity pool reflection for penthouses, fire glow for residences */}
      {isPenthouse ? (
        <div className="absolute bottom-[30%] right-[8%] h-11 w-28 rounded-full bg-gradient-to-r from-[#178a99] via-[#26b5c4] to-[#167382] opacity-80 shadow-[0_0_28px_rgba(38,181,196,0.45)] sm:bottom-[18%] sm:right-[12%] sm:h-14 sm:w-36" />
      ) : (
        <div className="absolute bottom-[30%] right-[10%] flex h-10 w-24 items-center justify-center rounded-full bg-[#2a221b] shadow-2xl sm:bottom-[18%] sm:right-[14%] sm:h-12 sm:w-32">
          <div className="h-4 w-8 rounded-full bg-[#ff9b42] opacity-85 blur-[2px] sm:h-5 sm:w-10" />
        </div>
      )}
      {/* Bottom scrim for crisp white serif caption */}
      <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/85 via-black/45 to-transparent" />
    </div>
  );
}

export function BookingModal() {
  const isOpen = useAppStore((s) => s.bookingOpen);
  const bookingUnitId = useAppStore((s) => s.bookingUnitId);
  const closeBooking = useAppStore((s) => s.closeBooking);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [unitId, setUnitId] = useState(bookingUnitId);
  const [slot, setSlot] = useState<SlotType>('Golden hour');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  // Sync pre-selected residence and reset status whenever popup opens
  useEffect(() => {
    if (isOpen) {
      setUnitId(bookingUnitId);
      setErrors({});
      if (submitted) {
        setFullName('');
        setEmail('');
        setPhone('');
        setDate('');
        setSlot('Golden hour');
      }
      setSubmitted(false);
    }
  }, [isOpen, bookingUnitId]);

  // Close cleanly on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeBooking();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, closeBooking]);

  if (!isOpen) return null;

  const selectedUnit = getUnitById(unitId);
  const previewUrl = ASSET_MANIFEST.bookingPreviews[selectedUnit.id];
  const todayStr = new Date().toISOString().split('T')[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: FormErrors = {};

    if (!fullName.trim() || fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!date) {
      nextErrors.date = 'Please select a preferred date.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      setSubmitted(true);
    }
  };

  const inputBase =
    'w-full border-b border-[#F2EDE3]/20 bg-transparent pb-2 pt-1 text-[14px] text-[#F2EDE3] placeholder:text-[#F2EDE3]/30 focus:border-[#C19A45] focus:outline-none transition-colors';
  const labelBase =
    'block text-[9px] font-medium uppercase tracking-[0.2em] text-[#F2EDE3]/55';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Private viewing request"
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/65 backdrop-blur-md sm:items-center sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeBooking();
      }}
    >
      <div className="relative grid h-[94dvh] w-full max-w-[820px] grid-cols-1 overflow-y-auto rounded-t-[28px] border border-[#F2EDE3]/15 bg-[#17130F] shadow-[0_32px_90px_rgba(0,0,0,0.65)] sm:h-auto sm:max-h-[92vh] sm:grid-cols-[0.95fr_1.05fr] sm:overflow-hidden sm:rounded-[28px]">
        {/* Close button (44px accessible touch target) */}
        <button
          type="button"
          onClick={closeBooking}
          aria-label="Close booking dialog"
          className="absolute right-3.5 top-3.5 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-[#F2EDE3]/20 bg-black/55 text-[#F2EDE3]/90 backdrop-blur-sm transition-colors hover:border-[#C19A45] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left / Top preview banner */}
        <div className="relative h-48 shrink-0 sm:h-auto sm:min-h-[520px]">
          {previewUrl ? (
            <>
              <img
                src={previewUrl}
                alt={`${selectedUnit.unit} ${selectedUnit.name}`}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/85 via-black/45 to-transparent" />
            </>
          ) : (
            <UnitPreviewBackdrop isPenthouse={selectedUnit.category === 'penthouse'} />
          )}

          <div className="absolute bottom-4 left-5 right-5 sm:bottom-6 sm:left-6 sm:right-6">
            <p className="label-micro text-[#C19A45]">
              {selectedUnit.category === 'penthouse' ? 'Crown Penthouse' : 'Residence'}
            </p>
            <h3 className="mt-1 font-serif text-[26px] font-normal leading-none text-[#F2EDE3] sm:text-[32px]">
              {selectedUnit.unit} · {selectedUnit.name}
            </h3>
            <p className="mt-1.5 text-[11px] tracking-[0.06em] text-[#F2EDE3]/75">
              {selectedUnit.interiorArea} m² · {selectedUnit.terraceArea} m² terrace · {selectedUnit.heightMeters} m up
            </p>
          </div>
        </div>

        {/* Right / Form body */}
        <div className="flex flex-col justify-center p-5 sm:p-8">
          {submitted ? (
            <div className="py-6 text-center sm:py-10">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#C19A45]/60 bg-[#C19A45]/15 text-[#C19A45]">
                <Check className="h-6 w-6" />
              </div>
              <p className="label-micro mt-4 text-[#C19A45]">Request received</p>
              <h2 className="mt-2 font-serif text-[34px] leading-tight text-[#F2EDE3]">
                We look forward to welcoming you.
              </h2>
              <p className="mx-auto mt-3 max-w-xs text-[13px] leading-relaxed text-[#F2EDE3]/72">
                Private viewing requested for{' '}
                <span className="font-medium text-[#F2EDE3]">
                  {selectedUnit.unit} ({selectedUnit.name})
                </span>{' '}
                on <span className="font-medium text-[#F2EDE3]">{date}</span> during{' '}
                <span className="font-medium text-[#F2EDE3]">{slot}</span>.
              </p>
              <p className="mt-4 text-[11px] text-[#F2EDE3]/45">
                {SITE_CONFIG.bookingDisclaimer}
              </p>
              <button
                type="button"
                onClick={closeBooking}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#F2EDE3] px-7 py-2.5 text-[12px] font-semibold tracking-[0.03em] text-[#14213D] transition-all hover:bg-white"
              >
                Return to experience
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <p className="label-micro text-[#C19A45]">Private viewing</p>
                <h2 className="mt-1.5 font-serif text-[30px] font-normal italic leading-[1.08] text-[#F2EDE3] sm:text-[34px]">
                  Visit at the hour you choose.
                </h2>
              </div>

              <div>
                <label htmlFor="booking-name" className={labelBase}>
                  Full name
                </label>
                <input
                  id="booking-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                  }}
                  placeholder="Enter your name"
                  className={inputBase}
                />
                {errors.fullName && (
                  <p className="mt-1 text-[11px] text-amber-300">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label htmlFor="booking-email" className={labelBase}>
                  Email
                </label>
                <input
                  id="booking-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  placeholder="name@example.com"
                  className={inputBase}
                />
                {errors.email && (
                  <p className="mt-1 text-[11px] text-amber-300">{errors.email}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="booking-phone" className={labelBase}>
                    Phone (optional)
                  </label>
                  <input
                    id="booking-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className={inputBase}
                  />
                </div>
                <div>
                  <label htmlFor="booking-date" className={labelBase}>
                    Preferred date
                  </label>
                  <input
                    id="booking-date"
                    type="date"
                    min={todayStr}
                    value={date}
                    onChange={(e) => {
                      setDate(e.target.value);
                      if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
                    }}
                    className={`${inputBase} [color-scheme:dark]`}
                  />
                  {errors.date && (
                    <p className="mt-1 text-[11px] text-amber-300">{errors.date}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="booking-residence" className={labelBase}>
                  Residence
                </label>
                <select
                  id="booking-residence"
                  value={unitId}
                  onChange={(e) => setUnitId(e.target.value)}
                  className={`${inputBase} bg-[#17130F]`}
                >
                  {RESIDENCE_UNITS.map((u) => (
                    <option key={u.id} value={u.id} className="bg-[#17130F] text-[#F2EDE3]">
                      {u.unit} · {u.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Preferred hour chips */}
              <div className="flex flex-wrap gap-2 pt-1">
                {SITE_CONFIG.bookingSlots.map((opt) => {
                  const active = opt === slot;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSlot(opt)}
                      className={`rounded-full border px-3.5 py-1.5 text-[11px] font-medium tracking-[0.03em] transition-all ${
                        active
                          ? 'border-[#F2EDE3] bg-[#F2EDE3] text-[#14213D]'
                          : 'border-[#F2EDE3]/20 text-[#F2EDE3]/80 hover:border-[#C19A45]/60 hover:text-[#F2EDE3]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#F2EDE3] py-3 text-[12px] font-semibold tracking-[0.03em] text-[#14213D] shadow-[0_10px_24px_rgba(0,0,0,0.35)] transition-all hover:bg-white active:scale-[0.99]"
              >
                <span>Request my viewing</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              <p className="text-[10px] leading-relaxed text-[#F2EDE3]/45">
                {SITE_CONFIG.bookingDisclaimer}
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
