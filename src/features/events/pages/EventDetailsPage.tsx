import { useState } from 'react';
import {
  Check, ChevronLeft, ChevronRight, FileJson, History,
  LockKeyhole, RefreshCw, Trash2, X,
} from 'lucide-react';
import { decodePayload, type EventDetail, type ReplaySummary } from '../../../api';
import { Button } from '../../../ui';
import {
  Card, EmptyState, ErrorState, LoadingState, MethodBadge, PageHeading,
} from '../../../shared/components/feedback';
import { formatBytes, formatDate, shortId } from '../../../shared/lib/formatters';

export function EventDetailsPage({ event, replays, loading, error, onRetry, onReplay, onDelete, onOpenReplay }: {
  event: EventDetail | null; replays: ReplaySummary[]; loading: boolean; error: string; onRetry: () => void; onReplay: () => void; onDelete: () => void; onOpenReplay: (id: number) => void;
}) {
  const [tab, setTab] = useState<'payload' | 'headers' | 'query'>('payload');
  if (loading && !event) return <LoadingState />;
  if (error && !event) return <ErrorState message={error} onRetry={onRetry} />;
  if (!event) return <EmptyState icon={<FileJson size={22} />} title="Evento não encontrado" description="O evento foi removido ou não pertence à sua conta." />;
  const payload = decodePayload(event.payloadBase64, event.contentType);
  return <><div className="back-line"><a href="/app/events" onClick={(e) => { e.preventDefault(); history.pushState({}, '', '/app/events'); window.dispatchEvent(new PopStateEvent('popstate')); }}><ChevronLeft size={15} /> Eventos</a><span>/</span><span>{shortId(event.id)}</span></div><PageHeading title={`Evento ${shortId(event.id)}`} description={`Recebido em ${formatDate(event.receivedAt)} · Endpoint ${shortId(event.endpointId)}`} actions={<><Button variant="secondary" onClick={() => { if (window.confirm('Excluir este evento e seu histórico de Replay?')) onDelete(); }}><Trash2 size={15} /> Excluir</Button><Button onClick={onReplay}><RefreshCw size={15} /> Executar Replay</Button></>} /><div className="event-meta-grid"><div><span>Método</span><MethodBadge method={event.httpMethod} /></div><div><span>Content-Type</span><strong>{event.contentType || 'Não informado'}</strong></div><div><span>Tamanho</span><strong>{formatBytes(event.contentLength)}</strong></div><div><span>Recebido</span><strong>{formatDate(event.receivedAt)}</strong></div></div><Card className="inspector-panel"><div className="panel-heading"><div><h2>Inspector</h2><p>Conteúdo original da requisição.</p></div><span className="encrypted-label"><LockKeyhole size={13} /> Dados sensíveis protegidos</span></div><div className="inspector-tabs">{(['payload', 'headers', 'query'] as const).map((item) => <button type="button" key={item} className={tab === item ? 'selected' : ''} onClick={() => setTab(item)}>{item === 'payload' ? 'Payload' : item === 'headers' ? 'Headers' : 'Query string'}</button>)}</div>{tab === 'payload' ? <pre className="code-block">{payload}</pre> : tab === 'headers' ? <div className="inspector-kv">{Object.entries(event.headers || {}).map(([key, values]) => <div key={key}><strong>{key}</strong><code>{values.join(', ')}</code></div>)}</div> : <pre className="code-block query-block">{event.rawQueryString || 'Nenhum parâmetro recebido.'}</pre>}</Card><Card className="table-panel"><div className="panel-heading"><div><h2>Histórico de Replay</h2><p>Tentativas associadas a este evento.</p></div><span className="result-count">{replays.length} tentativas</span></div>{replays.length ? <div className="recent-replays">{replays.map((replay) => <button type="button" className="replay-row" key={replay.id} onClick={() => onOpenReplay(replay.id)}><span className={`replay-icon ${replay.successful ? 'success' : 'failed'}`}>{replay.successful ? <Check size={16} /> : <X size={16} />}</span><span className="replay-main"><strong>Replay {shortId(replay.id)}</strong><small>{formatDate(replay.attemptedAt)}</small></span><span className={replay.successful ? 'success-text' : 'danger-text'}>{replay.responseStatus ? `HTTP ${replay.responseStatus}` : replay.errorCode || 'Falha'}</span><span className="duration-label">{replay.durationMs} ms</span><ChevronRight size={15} /></button>)}</div> : <EmptyState icon={<History size={22} />} title="Sem tentativas de Replay" description="Execute um Replay para testar este evento em um destino." action={<Button onClick={onReplay}><RefreshCw size={15} /> Executar Replay</Button>} />}</Card></>;
}
