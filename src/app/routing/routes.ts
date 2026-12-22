export type Route =
  | { kind: 'landing' }
  | { kind: 'auth'; mode: 'login' | 'register' }
  | { kind: 'legal'; doc: 'terms' | 'privacy' }
  | { kind: 'dashboard' | 'endpoints' | 'events' | 'replays' }
  | { kind: 'endpoint'; id: number }
  | { kind: 'event'; id: number }
  | { kind: 'not-found' };

export function routeFromPath(path: string): Route {
  const normalizedPath = path.length > 1 ? path.replace(/\/+$/, '') : path;

  if (normalizedPath === '/' || normalizedPath === '') return { kind: 'landing' };
  if (normalizedPath === '/login') return { kind: 'auth', mode: 'login' };
  if (normalizedPath === '/register') return { kind: 'auth', mode: 'register' };
  if (normalizedPath === '/terms') return { kind: 'legal', doc: 'terms' };
  if (normalizedPath === '/privacy') return { kind: 'legal', doc: 'privacy' };
  if (normalizedPath === '/app' || normalizedPath === '/app/dashboard') return { kind: 'dashboard' };
  if (normalizedPath === '/app/endpoints') return { kind: 'endpoints' };
  if (normalizedPath === '/app/events') return { kind: 'events' };
  if (normalizedPath === '/app/replays') return { kind: 'replays' };
  const endpointMatch = normalizedPath.match(/^\/app\/endpoints\/(\d+)$/);
  if (endpointMatch) return { kind: 'endpoint', id: Number(endpointMatch[1]) };
  const eventMatch = normalizedPath.match(/^\/app\/events\/(\d+)$/);
  if (eventMatch) return { kind: 'event', id: Number(eventMatch[1]) };
  return { kind: 'not-found' };
}
