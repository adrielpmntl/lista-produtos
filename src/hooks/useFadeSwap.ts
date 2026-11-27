import { useEffect, useRef, useState } from 'react';
import { REDUCED_MOTION_QUERY, useMediaQuery } from './useMediaQuery';

const FADE_MS = 160;

export function useFadeSwap<T>(items: T, transitionKey: string) {
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const [shown, setShown] = useState(items);
  const [fading, setFading] = useState(false);
  const lastKey = useRef(transitionKey);

  useEffect(() => {
    if (transitionKey === lastKey.current || reducedMotion) {
      lastKey.current = transitionKey;
      setShown(items);
      setFading(false);
      return;
    }
    lastKey.current = transitionKey;
    setFading(true);
    const timer = window.setTimeout(() => {
      setShown(items);
      setFading(false);
    }, FADE_MS);
    return () => window.clearTimeout(timer);
  }, [items, transitionKey, reducedMotion]);

  return { shown, fading };
}
