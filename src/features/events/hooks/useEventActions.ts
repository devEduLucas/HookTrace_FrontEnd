import { api } from '../../../api';

export function useEventActions({
  navigate,
  notify,
  retry,
}: {
  navigate: (path: string) => void;
  notify: (title: string, message: string, kind?: 'success' | 'error' | 'info') => void;
  retry: () => void;
}) {
  const deleteEvent = async (id: number) => {
    try {
      await api.deleteEvent(id);
      notify('Evento excluído', 'O evento e as tentativas associadas foram removidos.', 'success');
      navigate('/app/events');
      retry();
    } catch (reason) {
      notify('Não foi possível excluir', reason instanceof Error ? reason.message : 'Tente novamente.', 'error');
    }
  };

  return { deleteEvent };
}
