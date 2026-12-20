import { useCallback, useEffect, useState } from 'react';
import {
  api, hasSession, type DashboardResponse, type Endpoint, type EventDetail,
  type EventPage, type ReplaySummary, type User,
} from '../../api';
import type { Route } from '../routing/routes';
import type { EventFilters } from '../types';

export function useWorkspaceData({
  pathname,
  route,
  user,
  setUser,
  navigate,
}: {
  pathname: string;
  route: Route;
  user: User | null;
  setUser: (user: User | null) => void;
  navigate: (path: string) => void;
}) {
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [endpoints, setEndpoints] = useState<Endpoint[]>([]);
  const [endpoint, setEndpoint] = useState<Endpoint | null>(null);
  const [eventsPage, setEventsPage] = useState<EventPage | null>(null);
  const [event, setEvent] = useState<EventDetail | null>(null);
  const [eventReplays, setEventReplays] = useState<ReplaySummary[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [filters, setFilters] = useState<EventFilters>({ endpointId: 'all', httpMethod: '', from: '', to: '', page: 0 });

  const retry = useCallback(() => setReloadKey((value) => value + 1), []);
  const isProtected = ['dashboard', 'endpoints', 'endpoint', 'events', 'event', 'replays'].includes(route.kind);

  useEffect(() => {
    if (!isProtected) {
      setBusy(false);
      setError('');
      return;
    }
    if (!hasSession()) {
      setUser(null);
      navigate('/login');
      return;
    }

    let active = true;
    setBusy(true);
    setError('');

    const load = async () => {
      try {
        let currentUser = user;
        if (!currentUser) {
          currentUser = await api.me();
          if (active) setUser(currentUser);
        }
        if (!active) return;

        if (route.kind === 'dashboard' || route.kind === 'replays') {
          const result = await api.dashboard();
          if (active) setDashboard(result);
        } else if (route.kind === 'endpoints') {
          const result = await api.endpoints();
          if (active) setEndpoints(result);
        } else if (route.kind === 'endpoint') {
          const [detail, all] = await Promise.all([api.endpoint(route.id), api.endpoints()]);
          if (active) {
            setEndpoint(detail);
            setEndpoints(all);
          }
        } else if (route.kind === 'events') {
          const [page, all] = await Promise.all([
            api.events({
              page: filters.page,
              size: 25,
              endpointId: filters.endpointId === 'all' ? 'all' : Number(filters.endpointId),
              httpMethod: filters.httpMethod,
              from: filters.from && filters.to ? new Date(filters.from).toISOString() : undefined,
              to: filters.from && filters.to ? new Date(filters.to).toISOString() : undefined,
            }),
            api.endpoints(),
          ]);
          if (active) {
            setEventsPage(page);
            setEndpoints(all);
          }
        } else if (route.kind === 'event') {
          const [detail, attempts, all] = await Promise.all([
            api.event(route.id),
            api.eventReplays(route.id),
            api.endpoints(),
          ]);
          if (active) {
            setEvent(detail);
            setEventReplays(attempts.content || []);
            setEndpoints(all);
          }
        }
      } catch (reason) {
        if (active) setError(reason instanceof Error ? reason.message : 'Erro inesperado ao carregar os dados.');
      } finally {
        if (active) setBusy(false);
      }
    };

    void load();
    return () => { active = false; };
  }, [pathname, reloadKey, filters.endpointId, filters.httpMethod, filters.from, filters.to, filters.page, isProtected, navigate, route, setUser, user]);

  return {
    dashboard,
    setDashboard,
    endpoints,
    setEndpoints,
    endpoint,
    setEndpoint,
    eventsPage,
    event,
    eventReplays,
    busy,
    error,
    filters,
    setFilters,
    retry,
  };
}
