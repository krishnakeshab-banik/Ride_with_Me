import { CarFront } from 'lucide-react';
import { useEffect, useState } from 'react';

const INTRO_KEY = 'rwm.introPlayed';
const INTRO_MS = 980;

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
    <div className="intro-screen fixed inset-0 z-[80] flex items-center justify-center bg-canvas" role="status" aria-label="Opening Ride With Me">
      <div className="intro-brand flex flex-col items-center px-6 text-center">
        <div className="flex size-12 items-center justify-center rounded-control bg-primary text-on-primary">
          <CarFront className="size-6" aria-hidden />
        </div>
        <p className="mt-5 text-[1.65rem] font-semibold tracking-tight text-ink">Ride With Me</p>
        <p className="mt-1 text-sm text-ink-muted">Your Journey, Together.</p>
        <span className="intro-rule mt-6 h-px w-16 bg-primary" />
      </div>
    </div>
  );
}
