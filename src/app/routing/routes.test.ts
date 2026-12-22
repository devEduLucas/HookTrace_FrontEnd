import { describe, expect, it } from 'vitest';
import { routeFromPath } from './routes';

describe('routeFromPath', () => {
  it('maps public routes', () => {
    expect(routeFromPath('/')).toEqual({ kind: 'landing' });
    expect(routeFromPath('/login')).toEqual({ kind: 'auth', mode: 'login' });
    expect(routeFromPath('/register')).toEqual({ kind: 'auth', mode: 'register' });
    expect(routeFromPath('/terms')).toEqual({ kind: 'legal', doc: 'terms' });
    expect(routeFromPath('/privacy')).toEqual({ kind: 'legal', doc: 'privacy' });
  });

  it('maps workspace collection routes', () => {
    expect(routeFromPath('/app')).toEqual({ kind: 'dashboard' });
    expect(routeFromPath('/app/dashboard')).toEqual({ kind: 'dashboard' });
    expect(routeFromPath('/app/endpoints')).toEqual({ kind: 'endpoints' });
    expect(routeFromPath('/app/events')).toEqual({ kind: 'events' });
    expect(routeFromPath('/app/replays')).toEqual({ kind: 'replays' });
  });

  it('maps endpoint and event detail routes', () => {
    expect(routeFromPath('/app/endpoints/42')).toEqual({ kind: 'endpoint', id: 42 });
    expect(routeFromPath('/app/events/73')).toEqual({ kind: 'event', id: 73 });
  });

  it('accepts trailing slashes on valid routes', () => {
    expect(routeFromPath('/app/endpoints/42/')).toEqual({ kind: 'endpoint', id: 42 });
    expect(routeFromPath('/app/events/73/')).toEqual({ kind: 'event', id: 73 });
    expect(routeFromPath('/app/endpoints/')).toEqual({ kind: 'endpoints' });
    expect(routeFromPath('/login/')).toEqual({ kind: 'auth', mode: 'login' });
  });

  it('returns not-found for unsupported paths', () => {
    expect(routeFromPath('/unknown')).toEqual({ kind: 'not-found' });
    expect(routeFromPath('/app/endpoints/not-a-number')).toEqual({ kind: 'not-found' });
  });
});
