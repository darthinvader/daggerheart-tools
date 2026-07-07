/**
 * GM resources bar — d20 roller hook.
 *
 * Animated "rolling" effect: cycles 8 random faces at 80ms, then settles on
 * a final value. Cleans up its interval on unmount.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

export function useGmDieRoll() {
  const [gmDieResult, setGmDieResult] = useState<number | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const rollGmDie = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);

    setIsRolling(true);
    setGmDieResult(null);
    let count = 0;
    intervalRef.current = setInterval(() => {
      setGmDieResult(Math.floor(Math.random() * 20) + 1);
      count++;
      if (count >= 8) {
        clearInterval(intervalRef.current!);
        intervalRef.current = null;
        setGmDieResult(Math.floor(Math.random() * 20) + 1);
        setIsRolling(false);
      }
    }, 80);
  }, []);

  return { gmDieResult, isRolling, rollGmDie };
}
