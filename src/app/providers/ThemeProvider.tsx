import { useEffect } from 'react';
import type { Theme } from '../../ui';

export function ThemeProvider({ theme }: { theme: Theme }) {
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem('hooktrace.theme', theme);
  }, [theme]);
  return null;
}
