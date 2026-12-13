import { useCallback, useEffect, useState } from 'react';

/** Counts down once per second from `initialSeconds`; call `restart` to begin again. */
export function useCountdown(initialSeconds: number) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setTimeout(() => setSecondsLeft((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft]);

  const restart = useCallback((seconds = initialSeconds) => setSecondsLeft(seconds), [initialSeconds]);

  return { secondsLeft, isDone: secondsLeft <= 0, restart };
}

/** Formats seconds as mm:ss. */
export const formatCountdown = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
};
