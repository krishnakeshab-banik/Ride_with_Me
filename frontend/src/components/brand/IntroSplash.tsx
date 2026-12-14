import { CarFront } from 'lucide-react';
import { useEffect, useState } from 'react';

const INTRO_KEY = 'rwm.introPlayed';
const INTRO_MS = 2400;

const alreadyPlayed = (): boolean => {
  try {
    return sessionStorage.getItem(INTRO_KEY) === '1';
  } catch {
    return false;
  }
};

const markPlayed = () => {
  try {
    sessionStorage.setItem(INTRO_KEY, '1');
  } catch {
    /* session storage can be unavailable */
  }
};

export function IntroSplash() {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      markPlayed();
      return false;
    }
    return !alreadyPlayed();
  });

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => {
      markPlayed();
      setVisible(false);
    }, INTRO_MS);
    return () => window.clearTimeout(timer);
  }, [visible]);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[80] overflow-hidden" aria-hidden>
      <div className="intro-split-up absolute inset-x-0 top-0 h-1/2 overflow-hidden bg-[#090403]">
        <div className="intro-orb absolute left-1/2 top-[18%] size-56 -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffd08a_0%,#ff7a1a_38%,#c2410c_68%,transparent_74%)] blur-[1px] md:size-72" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgb(223_100_9_/_0.55),transparent_62%)]" />
      </div>
      <div className="intro-split-down absolute inset-x-0 bottom-0 h-1/2 overflow-hidden bg-[#090403]">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#120805_0%,#090403_55%,#050303_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-[radial-gradient(ellipse_at_bottom,rgb(198_31_1_/_0.28),transparent_70%)]" />
      </div>
      <div className="intro-logo relative z-10 flex h-full flex-col items-center justify-center px-6 text-center text-[#fff4ea]">
        <div className="intro-mark mb-5 flex size-20 items-center justify-center rounded-full bg-[radial-gradient(circle_at_32%_28%,#ffd7a1,#ff7a1a_52%,#b45309)] text-[#140800] shadow-[0_0_48px_rgb(255_106_0_/_0.45)] md:size-24">
          <CarFront className="size-8 md:size-10" aria-hidden />
        </div>
        <p className="text-3xl font-bold tracking-tight md:text-4xl">Ride With Me</p>
        <p className="mt-2 text-sm text-[#f0b48a]">Your Journey, Together.</p>
      </div>
      <div className="intro-car pointer-events-none absolute top-1/2 left-0 z-20 flex -translate-y-1/2 items-center gap-3 text-[#ff9a3d]">
        <span className="h-px w-20 bg-[#ff7a1a]/60" />
        <CarFront className="size-8 drop-shadow-[0_0_14px_rgb(255_122_26_/_0.7)] md:size-10" aria-hidden />
      </div>
    </div>
  );
}
