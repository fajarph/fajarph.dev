import { useEffect, useState } from 'react';

const formatUtc = () => `${new Date().toISOString().slice(11, 19)} UTC`;

export function useUtcClock() {
  const [clock, setClock] = useState(formatUtc);

  useEffect(() => {
    const id = setInterval(() => {
      setClock(formatUtc());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return clock;
}
