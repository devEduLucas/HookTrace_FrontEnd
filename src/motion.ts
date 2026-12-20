import { useEffect, type CSSProperties } from 'react';

export function useReveal() {
  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>('[data-reveal], [data-split]');
    if (!('IntersectionObserver' in window)) { items.forEach((item) => item.classList.add('in')); return; }
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('in'); observer.unobserve(entry.target); }
    }), { threshold: 0.15 });
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);
}

export const reveal = (index = 0, direction: '' | 'left' | 'right' | 'scale' = '') => ({ 'data-reveal': direction, style: { '--d': `${index * 90}ms` } as CSSProperties });

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
