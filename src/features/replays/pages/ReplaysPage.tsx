import { Check, History, X } from 'lucide-react';
import type { DashboardResponse } from '../../../api';
import { Button } from '../../../ui';
import {
  Card, EmptyState, ErrorState, LoadingState, PageHeading,
} from '../../../shared/components/feedback';
import { formatDate, shortId } from '../../../shared/lib/formatters';

export function ReplaysPage({ data, loading, error, onRetry, onOpenReplay, onOpenEvent }: {
  data: DashboardResponse | null;
  loading: boolean;
  error: string;
  onRetry: () => void;
  onOpenReplay: (id: number) => void;
  onOpenEvent: (id: number) => void;
}) {
  const replays = data?.recentReplays || [];

  return (
    <>
      <PageHeading
        title="Histórico de Replay"
        description="Consulte o resultado das últimas tentativas de reenvio."
      />
      {error && <ErrorState message={error} onRetry={onRetry} />}
      {loading && !data ? (
        <LoadingState />
      ) : (
        <div data-tour="replay-history">
          <Card className="table-panel">
            {replays.length ? (
              <div className="recent-replays">
                {replays.map((replay) => (
                  <div className="replay-history-row" key={replay.id}>
                    <span className={`replay-icon ${replay.successful ? 'success' : 'failed'}`}>
                      {replay.successful ? <Check size={16} /> : <X size={16} />}
                    </span>
                    <button
                      type="button"
                      className="replay-main replay-open"
                      onClick={() => onOpenReplay(replay.id)}
                    >
                      <strong>Replay {shortId(replay.id)}</strong>
                      <small>Evento {shortId(replay.eventId)} · {formatDate(replay.attemptedAt)}</small>
                    </button>
                    <button type="button" className="link-button" onClick={() => onOpenEvent(replay.eventId)}>
                      Ver evento
                    </button>
                    <span className={replay.successful ? 'success-text' : 'danger-text'}>
                      {replay.responseStatus ? `HTTP ${replay.responseStatus}` : replay.errorCode || 'Falha'}
                    </span>
                    <span className="duration-label">{replay.durationMs} ms</span>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<History size={22} />}
                title="Nenhum Replay encontrado"
                description="O dashboard mostra até as 10 tentativas mais recentes. Execute um Replay a partir de um evento para começar."
                action={<Button variant="secondary" onClick={() => onOpenEvent(0)}>Ver eventos</Button>}
              />
            )}
          </Card>
        </div>
      )}
    </>
  );
}
