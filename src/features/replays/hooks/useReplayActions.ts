import { useState } from 'react';
import { api, type ReplayAttempt } from '../../../api';

export function useReplayActions({
  notify,
  retry,
}: {
  notify: (title: string, message: string, kind?: 'success' | 'error' | 'info') => void;
  retry: () => void;
}) {
  const [replayEventId, setReplayEventId] = useState<number | null>(null);
  const [replayBusy, setReplayBusy] = useState(false);
  const [selectedReplay, setSelectedReplay] = useState<ReplayAttempt | null>(null);
  const [replayDetailsBusy, setReplayDetailsBusy] = useState(false);

  const openReplayDetails = async (id: number) => {
    setReplayDetailsBusy(true);
    setSelectedReplay(null);
    try {
      const result = await api.replay(id);
      setSelectedReplay(result);
    } catch (reason) {
      notify('Falha ao abrir Replay', reason instanceof Error ? reason.message : 'Tente novamente.', 'error');
    } finally {
      setReplayDetailsBusy(false);
    }
  };

  const executeReplay = async (destination: string) => {
    if (replayEventId === null) return;
    setReplayBusy(true);
    try {
      const result = await api.replayEvent(replayEventId, destination || undefined);
      setSelectedReplay(result);
      setReplayEventId(null);
      notify(
        result.successful ? 'Replay concluído' : 'Replay registrado com falha',
        result.successful ? `Destino respondeu HTTP ${result.responseStatus}.` : result.errorMessage || result.errorCode || 'Verifique o destino.',
        result.successful ? 'success' : 'error',
      );
      retry();
    } catch (reason) {
      notify('Não foi possível executar o Replay', reason instanceof Error ? reason.message : 'Tente novamente.', 'error');
    } finally {
      setReplayBusy(false);
    }
  };

  const closeReplayDetails = () => {
    setSelectedReplay(null);
    setReplayDetailsBusy(false);
  };

  return {
    replayEventId,
    setReplayEventId,
    replayBusy,
    selectedReplay,
    replayDetailsBusy,
    closeReplayDetails,
    openReplayDetails,
    executeReplay,
  };
}
