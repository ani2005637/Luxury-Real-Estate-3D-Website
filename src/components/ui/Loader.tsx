import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useAppStore } from '../../store/useAppStore';

export function Loader() {
  const setLoading = useAppStore((s) => s.setLoading);
  const [fading, setFading] = useState(false);
  const [hidden, setHidden] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const lineTopRef = useRef<HTMLDivElement>(null);
  const lineBottomRef = useRef<HTMLDivElement>(null);
  const leftBarRef = useRef<HTMLDivElement>(null);
  const rightBarRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let hideTimer: number | undefined;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          setLoading(false);
          setFading(true);
          hideTimer = window.setTimeout(() => {
            setHidden(true);
          }, 700);
        },
      });

      tl.fromTo(
        [leftBarRef.current, rightBarRef.current],
        { scaleY: 0, opacity: 0 },
        { scaleY: 1, opacity: 1, duration: 0.65, stagger: 0.12, ease: 'power3.out' }
      )
        .fromTo(
          [lineTopRef.current, lineBottomRef.current],
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.5, stagger: 0.1, ease: 'power2.out' },
          '-=0.3'
        )
        .fromTo(
          progressRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.75, ease: 'power2.inOut' },
          '-=0.25'
        )
        .to({}, { duration: 0.15 });
    }, rootRef);

    return () => {
      if (hideTimer !== undefined) window.clearTimeout(hideTimer);
      ctx.revert();
    };
  }, [setLoading]);

  if (hidden) return null;

  return (
    <div
      ref={rootRef}
      aria-label="Loading"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-white transition-opacity duration-700 ease-in-out ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Minimal unbranded architectural elevation motif */}
      <div className="relative flex h-24 w-24 items-end justify-center gap-3 pb-3">
        <div
          ref={lineTopRef}
          className="absolute left-3 right-3 top-2 h-[1px] origin-center bg-[#14213D]/25"
        />
        <div
          ref={leftBarRef}
          className="h-14 w-4 origin-bottom rounded-t-[6px] bg-[#14213D]"
        />
        <div
          ref={rightBarRef}
          className="h-[72px] w-4 origin-bottom rounded-t-[6px] bg-[#C19A45]"
        />
        <div
          ref={lineBottomRef}
          className="absolute bottom-2 left-2 right-2 h-[1.5px] origin-center bg-[#14213D]/80"
        />
      </div>

      <div className="mt-6 h-[2px] w-36 overflow-hidden rounded-full bg-[#14213D]/10">
        <div
          ref={progressRef}
          className="h-full w-full origin-left rounded-full bg-[#C19A45]"
        />
      </div>
      <span className="mt-3 font-sans text-[10px] font-medium uppercase tracking-[0.28em] text-[#14213D]/55">
        Loading residences
      </span>
    </div>
  );
}
