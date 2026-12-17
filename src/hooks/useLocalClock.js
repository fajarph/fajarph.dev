import { useEffect, useState } from 'react';

const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Jakarta',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

const formatLocal = () => `${timeFormatter.format(new Date())} WIB`;

export function useLocalClock() {
  const [clock, setClock] = useState(formatLocal);

  useEffect(() => {
    const id = setInterval(() => {
      setClock(formatLocal());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return clock;
}
