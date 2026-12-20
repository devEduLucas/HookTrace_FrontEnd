import { useState } from 'react';
import { api, type CreatedEndpoint, type Endpoint } from '../../../api';

export function useEndpointActions({
  navigate,
  notify,
  retry,
  setEndpoint,
  setEndpoints,
}: {
  navigate: (path: string) => void;
  notify: (title: string, message: string, kind?: 'success' | 'error' | 'info') => void;
  retry: () => void;
  setEndpoint: (endpoint: Endpoint | null) => void;
  setEndpoints: (update: (current: Endpoint[]) => Endpoint[]) => void;
}) {
  const [createOpen, setCreateOpen] = useState(false);
  const [createBusy, setCreateBusy] = useState(false);
  const [createdEndpoint, setCreatedEndpoint] = useState<CreatedEndpoint | null>(null);
  const [captureUrl, setCaptureUrl] = useState('');

  const createEndpoint = async (name: string, description: string) => {
    setCreateBusy(true);
    try {
      const created = await api.createEndpoint(name, description);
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
    setCreateOpen(false);
    setCreatedEndpoint(null);
    if (createdEndpoint) {
      setCaptureUrl('');
      navigate(`/app/endpoints/${createdEndpoint.id}`);
      retry();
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
      notify('Endpoint excluído', 'Os eventos associados também foram removidos.', 'success');
      setEndpoint(null);
      navigate('/app/endpoints');
      retry();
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
    notify('Destino salvo', 'O endpoint usará esse destino no Replay.', 'success');
  };

  const clearEndpointDestination = async (id: number) => {
    const updated = await api.clearDestination(id);
    setEndpoint(updated);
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
