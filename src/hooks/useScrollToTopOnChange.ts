import { useEffect, useRef, type RefObject } from 'react';

export function useScrollToTopOnChange(key: string, anchorRef: RefObject<HTMLElement | null>): void {
  const previousKey = useRef(key);

  useEffect(() => {
    if (key === previousKey.current) return;
    previousKey.current = key;
    const anchor = anchorRef.current;
    if (!anchor) return;
    const headerHeight = document.querySelector('header')?.getBoundingClientRect().height ?? 0;
    const top = anchor.getBoundingClientRect().top + window.scrollY - headerHeight;
    if (window.scrollY > top) window.scrollTo({ top: Math.max(0, top) });
  }, [key, anchorRef]);
}
