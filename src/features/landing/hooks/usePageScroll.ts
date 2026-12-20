import { useEffect, type RefObject } from 'react';

/** Expõe --sy (scroll em px) e --progress (0-1) no elemento e marca `.scrolled`. */
export function usePageScroll(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      root.style.setProperty('--sy', String(y));
      root.style.setProperty('--progress', String(max > 0 ? y / max : 0));
      root.classList.toggle('scrolled', y > 8);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame); };
  }, [ref]);
}
