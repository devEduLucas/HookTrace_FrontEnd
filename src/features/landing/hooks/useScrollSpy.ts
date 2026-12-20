import { useEffect, useState } from 'react';

/** Retorna o id da seção `[data-spy]` que cruza o meio da tela. */
export function useScrollSpy() {
  const [active, setActive] = useState('');
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => { if (entry.isIntersecting) setActive(entry.target.id); }),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    document.querySelectorAll('[data-spy]').forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);
  return active;
}
