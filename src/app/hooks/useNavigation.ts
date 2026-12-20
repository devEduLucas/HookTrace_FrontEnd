import { useCallback, useEffect, useMemo, useState } from 'react';
import { routeFromPath } from '../routing/routes';

export function useNavigation() {
  const [pathname, setPathname] = useState(window.location.pathname);
  const route = useMemo(() => routeFromPath(pathname), [pathname]);

  const navigate = useCallback((path: string) => {
    if (window.location.pathname !== path) window.history.pushState({}, '', path);
    setPathname(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const syncPath = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', syncPath);
    return () => window.removeEventListener('popstate', syncPath);
  }, []);

  return { pathname, route, navigate };
}
