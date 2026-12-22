import { useState } from 'react';
import {
  api,
  type CreatedEndpoint,
  type DashboardResponse,
  type Endpoint,
} from '../../../api';

export function useEndpointActions({
  navigate,
  notify,
  setEndpoint,
  setEndpoints,
  setDashboard,
}: {
  navigate: (path: string) => void;
  notify: (title: string, message: string, kind?: 'success' | 'error' | 'info') => void;
  setEndpoint: (endpoint: Endpoint | null) => void;
  setEndpoints: (update: (current: Endpoint[]) => Endpoint[]) => void;
  setDashboard: (
    update: (current: DashboardResponse | null) => DashboardResponse | null,
  ) => void;
}) {
  const [createOpen, setCreateOpen] = useState(false);
  const [createBusy, setCreateBusy] = useState(false);
  const [createdEndpoint, setCreatedEndpoint] = useState<CreatedEndpoint | null>(null);
  const [captureUrl, setCaptureUrl] = useState('');

  const createEndpoint = async (name: string, description: string) => {
    setCreateBusy(true);
    try {
      const created = await api.createEndpoint(name, description);
      const endpointSummary: Endpoint = {
        id: created.id,
        name: created.name,
        description: created.description,
        active: created.active,
        destinationUrl: null,
        createdAt: created.createdAt,
        updatedAt: created.createdAt,
      };

      setEndpoints((current) => [
        endpointSummary,
        ...current.filter((item) => item.id !== created.id),
      ]);
      setDashboard((current) => current
        ? {
            ...current,
            totals: {
              ...current.totals,
              endpoints: current.totals.endpoints + 1,
            },
          }
        : current);

      setCreatedEndpoint(created);
      setCaptureUrl(created.captureUrl);
      notify('Endpoint criado', 'Copie a URL de captura para configurar seu serviço.', 'success');
    } catch (reason) {
      notify('Não foi possível criar', reason instanceof Error ? reason.message : 'Tente novamente.', 'error');
    } finally {
      setCreateBusy(false);
    }
  };

  const closeCreate = () => {
    const createdId = createdEndpoint?.id;
    setCreateOpen(false);
    setCreatedEndpoint(null);

    if (createdId !== undefined) {
      setCaptureUrl('');
      // Changing the route already triggers the workspace data loader.
      // Avoid retrying at the same time, which caused duplicate requests/renders.
      navigate(`/app/endpoints/${createdId}`);
    }
  };

  const openEndpoint = (id: number) => {
    setCaptureUrl('');
    navigate(`/app/endpoints/${id}`);
  };

  const saveEndpoint = async (id: number, values: { name: string; description: string; active: boolean }) => {
    const updated = await api.updateEndpoint(id, values);
    setEndpoint(updated);
    setEndpoints((current) => current.map((item) => item.id === id ? updated : item));
    notify('Endpoint atualizado', 'As configurações foram salvas.', 'success');
  };

  const deleteEndpoint = async (id: number) => {
    try {
      await api.deleteEndpoint(id);
      setEndpoint(null);
      setEndpoints((current) => current.filter((item) => item.id !== id));
      setDashboard((current) => current
        ? {
            ...current,
            totals: {
              ...current.totals,
              endpoints: Math.max(0, current.totals.endpoints - 1),
            },
          }
        : current);
      notify('Endpoint excluído', 'Os eventos associados também foram removidos.', 'success');
      // The route change reloads the endpoint collection; no extra retry is needed.
      navigate('/app/endpoints');
    } catch (reason) {
      notify('Não foi possível excluir', reason instanceof Error ? reason.message : 'Tente novamente.', 'error');
    }
  };

  const rotateEndpoint = async (id: number) => {
    const rotated = await api.rotateEndpointToken(id);
    setCaptureUrl(rotated.captureUrl);
    notify('Token rotacionado', 'A URL anterior foi invalidada.', 'success');
  };

  const saveEndpointDestination = async (id: number, url: string) => {
    const updated = await api.setDestination(id, url);
    setEndpoint(updated);
    setEndpoints((current) => current.map((item) => item.id === id ? updated : item));
    notify('Destino salvo', 'O endpoint usará esse destino no Replay.', 'success');
  };

  const clearEndpointDestination = async (id: number) => {
    const updated = await api.clearDestination(id);
    setEndpoint(updated);
    setEndpoints((current) => current.map((item) => item.id === id ? updated : item));
    notify('Destino removido', 'Não há mais destino padrão configurado.', 'success');
  };

  return {
    createOpen,
    setCreateOpen,
    createBusy,
    createdEndpoint,
    captureUrl,
    createEndpoint,
    closeCreate,
    openEndpoint,
    saveEndpoint,
    deleteEndpoint,
    rotateEndpoint,
    saveEndpointDestination,
    clearEndpointDestination,
  };
}
