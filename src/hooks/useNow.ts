import { useEffect, useState } from 'react';

const TICK_MS = 250;

/**
 * Current time that re-renders while `until` is in the future (for countdowns), then stops.
 * Timers are cleared on unmount or when the deadline changes.
 */
export function useNow(until: number | null): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (until === null) return undefined;
    const tick = () => {
      setNow(Date.now());
    };
    const first = setTimeout(tick, 0);
    const interval = setInterval(() => {
      tick();
      if (Date.now() >= until) clearInterval(interval);
    }, TICK_MS);
    return () => {
      clearTimeout(first);
      clearInterval(interval);
    };
  }, [until]);

  return now;
}
