import { useState, useEffect } from 'react';

export function useTickingClock(intervalMs = 1000) {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const i = setInterval(() => setTime(new Date()), intervalMs);
    return () => clearInterval(i);
  }, [intervalMs]);
  return time;
}
