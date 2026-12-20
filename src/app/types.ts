export type { Route } from './routing/routes';

export type EventFilters = {
  endpointId: string;
  httpMethod: string;
  from: string;
  to: string;
  page: number;
};

export type Toast = {
  id: number;
  title: string;
  message?: string;
  kind: 'success' | 'error' | 'info';
};
