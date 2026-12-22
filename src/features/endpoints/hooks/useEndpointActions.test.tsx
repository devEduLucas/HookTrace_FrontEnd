// @vitest-environment jsdom

import { act, cleanup, renderHook } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api, type DashboardResponse, type Endpoint } from '../../../api';
import { useEndpointActions } from './useEndpointActions';

vi.mock('../../../api', () => ({
  api: {
    createEndpoint: vi.fn(),
    updateEndpoint: vi.fn(),
    deleteEndpoint: vi.fn(),
    rotateEndpointToken: vi.fn(),
    setDestination: vi.fn(),
    clearDestination: vi.fn(),
  },
}));

const emptyDashboard: DashboardResponse = {
  from: '2026-12-01',
  to: '2026-12-22',
  totals: {
    endpoints: 0,
    events: 0,
    replayAttempts: 0,
    successfulReplays: 0,
    failedReplays: 0,
  },
  eventsByDay: [],
  recentEvents: [],
  recentReplays: [],
};

const createdEndpoint = {
  id: 7,
  name: 'CifraWealth',
  description: 'Monitorar requisições da API de transações',
  active: true,
  captureUrl: 'https://hooktrace.example/api/v1/ingest/test-token',
  createdAt: '2026-12-22T19:00:00.000Z',
};

const initialEndpoint: Endpoint = {
  id: 7,
  name: 'CifraWealth',
  description: 'Monitorar requisições da API de transações',
  active: true,
  destinationUrl: null,
  createdAt: '2026-12-22T19:00:00.000Z',
  updatedAt: '2026-12-22T19:00:00.000Z',
};

describe('useEndpointActions', () => {
  afterEach(() => cleanup());

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('updates the endpoint collection and sidebar total immediately after creation', async () => {
    vi.mocked(api.createEndpoint).mockResolvedValueOnce(createdEndpoint);

    const navigate = vi.fn();
    const notify = vi.fn();

    const { result } = renderHook(() => {
      const [endpoints, setEndpoints] = useState<Endpoint[]>([]);
      const [dashboard, setDashboard] = useState<DashboardResponse | null>(emptyDashboard);
      const [endpoint, setEndpoint] = useState<Endpoint | null>(null);
      const actions = useEndpointActions({
        navigate,
        notify,
        setEndpoint,
        setEndpoints,
        setDashboard,
      });

      return { ...actions, endpoints, dashboard, endpoint };
    });

    await act(async () => {
      await result.current.createEndpoint('CifraWealth', 'Monitorar requisições da API de transações');
    });

    expect(result.current.endpoints).toEqual([initialEndpoint]);
    expect(result.current.dashboard?.totals.endpoints).toBe(1);
    expect(result.current.createdEndpoint).toEqual(createdEndpoint);
    expect(result.current.captureUrl).toBe(createdEndpoint.captureUrl);

    act(() => {
      result.current.closeCreate();
    });

    expect(navigate).toHaveBeenCalledWith('/app/endpoints/7');
  });

  it('decrements the sidebar total and removes the endpoint after deletion', async () => {
    vi.mocked(api.deleteEndpoint).mockResolvedValueOnce(undefined);

    const navigate = vi.fn();
    const notify = vi.fn();

    const { result } = renderHook(() => {
      const [endpoints, setEndpoints] = useState<Endpoint[]>([initialEndpoint]);
      const [dashboard, setDashboard] = useState<DashboardResponse | null>({
        ...emptyDashboard,
        totals: { ...emptyDashboard.totals, endpoints: 1 },
      });
      const [endpoint, setEndpoint] = useState<Endpoint | null>(initialEndpoint);
      const actions = useEndpointActions({
        navigate,
        notify,
        setEndpoint,
        setEndpoints,
        setDashboard,
      });

      return { ...actions, endpoints, dashboard, endpoint };
    });

    await act(async () => {
      await result.current.deleteEndpoint(7);
    });

    expect(api.deleteEndpoint).toHaveBeenCalledWith(7);
    expect(result.current.endpoints).toEqual([]);
    expect(result.current.dashboard?.totals.endpoints).toBe(0);
    expect(result.current.endpoint).toBeNull();
    expect(navigate).toHaveBeenCalledWith('/app/endpoints');
  });
});
