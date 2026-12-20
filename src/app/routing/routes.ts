export type Route =
  | { kind: 'landing' }
  | { kind: 'auth'; mode: 'login' | 'register' }
  | { kind: 'legal'; doc: 'terms' | 'privacy' }
  | { kind: 'dashboard' | 'endpoints' | 'events' | 'replays' }
  | { kind: 'endpoint'; id: number }
  | { kind: 'event'; id: number }
  | { kind: 'not-found' };

export function routeFromPath(path: string): Route {
  if (path === '/' || path === '') return { kind: 'landing' };
  if (path === '/login') return { kind: 'auth', mode: 'login' };
  if (path === '/register') return { kind: 'auth', mode: 'register' };
  if (path === '/terms') return { kind: 'legal', doc: 'terms' };
  if (path === '/privacy') return { kind: 'legal', doc: 'privacy' };
  if (path === '/app' || path === '/app/dashboard') return { kind: 'dashboard' };
  if (path === '/app/endpoints') return { kind: 'endpoints' };
  if (path === '/app/events') return { kind: 'events' };
  if (path === '/app/replays') return { kind: 'replays' };
  const endpointMatch = path.match(/^\/app\/endpoints\/(\d+)$/);
  if (endpointMatch) return { kind: 'endpoint', id: Number(endpointMatch[1]) };
  const eventMatch = path.match(/^\/app\/events\/(\d+)$/);
  if (eventMatch) return { kind: 'event', id: Number(eventMatch[1]) };
  return { kind: 'not-found' };
}
