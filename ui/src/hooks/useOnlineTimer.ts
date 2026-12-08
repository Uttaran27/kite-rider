import { useEffect, useState } from 'react';

export function useOnlineTimer(isOnline: boolean): number {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!isOnline) {
      return;
    }

    const intervalId = setInterval(() => {
      setSeconds((previous) => previous + 1);
    }, 1000);

    return () => {
      clearInterval(intervalId);
      setSeconds(0);
    };
  }, [isOnline]);

  return seconds;
}
