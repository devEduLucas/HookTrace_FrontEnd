import {
  Activity, ArrowRight, Check, CheckCircle2, ChevronRight, History,
  Plus, RefreshCw, Webhook, X,
} from 'lucide-react';
import type { DashboardResponse } from '../../../api';
import { Button } from '../../../ui';
import {
  Card, EmptyState, ErrorState, LoadingState, PageHeading,
} from '../../../shared/components/feedback';
import { formatDate, shortId } from '../../../shared/lib/formatters';
import { EventTable } from '../../events/components/EventTable';
import { StatCard } from '../components/StatCard';

export function DashboardPage({ data, loading, error, onRetry, onNavigate, onOpenReplay }: {
  data: DashboardResponse | null; loading: boolean; error: string; onRetry: () => void; onNavigate: (path: string) => void; onOpenReplay: (id: number) => void;
}) {
  const totals = data?.totals;
  const maxBar = Math.max(1, ...(data?.eventsByDay.map((item) => item.total) || [1]));
  const bars = data?.eventsByDay.slice(-14) || [];
  return <>
    <PageHeading title="Visão geral" description="Acompanhe a atividade dos seus webhooks e integrações." actions={<Button onClick={() => onNavigate('/app/endpoints')}><Plus size={16} /> Novo endpoint</Button>} />
    {error && <ErrorState message={error} onRetry={onRetry} />}
    {loading && !data ? <LoadingState label="Carregando seu dashboard..." /> : data && <>
      <div className="stats-grid" data-tour="dashboard-metrics">
        <StatCard title="Endpoints" value={totals?.endpoints ?? 0} icon={<Webhook size={18} />} detail="No seu workspace" onClick={() => onNavigate('/app/endpoints')} />
        <StatCard title="Eventos recebidos" value={totals?.events ?? 0} icon={<Activity size={18} />} detail="Últimos 7 dias" trend="Atividade de captura" />
        <StatCard title="Replays executados" value={totals?.replayAttempts ?? 0} icon={<RefreshCw size={18} />} detail="Últimos 7 dias" />
        <StatCard title="Replays com sucesso" value={totals?.successfulReplays ?? 0} icon={<CheckCircle2 size={18} />} detail={`${totals?.failedReplays ?? 0} falhas no período`} good />
      </div>
      <div className="dashboard-grid" data-tour="dashboard-activity"><Card className="chart-panel"><div className="panel-heading"><div><h2>Volume de eventos</h2><p>Eventos recebidos por dia</p></div><span className="period-label">Últimos 7 dias</span></div><div className="bar-chart" role="img" aria-label="Gráfico de eventos por dia">{bars.map((item) => <div className="bar-column" key={item.date}><span className="bar-value">{item.total}</span><div className="bar-track"><div className="bar-fill" style={{ height: `${Math.max(3, (item.total / maxBar) * 100)}%` }} /></div><span className="bar-date">{new Date(`${item.date}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '')}</span></div>)}</div></Card><Card className="quick-panel"><div className="panel-heading"><div><h2>Resumo do período</h2><p>Saúde das execuções</p></div><Activity size={18} className="subtle-icon" /></div><div className="success-ring-wrap"><div className="success-ring" style={{ background: `radial-gradient(closest-side, var(--surface) 83%, transparent 85% 100%), conic-gradient(var(--success) ${totals?.replayAttempts ? (totals.successfulReplays / totals.replayAttempts) * 100 : 0}%, var(--surface-raised) 0)` }}><strong>{totals?.replayAttempts ? Math.round((totals.successfulReplays / totals.replayAttempts) * 100) : 0}%</strong><span>Sucesso</span></div></div><div className="quick-stats"><div><span className="dot dot-success" />Replays bem-sucedidos<strong>{totals?.successfulReplays ?? 0}</strong></div><div><span className="dot dot-error" />Replays com falha<strong>{totals?.failedReplays ?? 0}</strong></div></div></Card></div>
      <Card className="table-panel"><div className="panel-heading"><div><h2>Eventos recentes</h2><p>Últimas requisições recebidas</p></div><Button variant="ghost" size="sm" onClick={() => onNavigate('/app/events')}>Ver todos <ArrowRight size={14} /></Button></div><EventTable events={data.recentEvents || []} onSelect={(id) => onNavigate(`/app/events/${id}`)} /></Card>
      <Card className="table-panel"><div className="panel-heading"><div><h2>Replays recentes</h2><p>Últimas tentativas registradas</p></div><Button variant="ghost" size="sm" onClick={() => onNavigate('/app/replays')}>Ver histórico <ArrowRight size={14} /></Button></div>{(data.recentReplays || []).length ? <div className="recent-replays">{data.recentReplays.map((replay) => <button type="button" className="replay-row" key={replay.id} onClick={() => onOpenReplay(replay.id)}><span className={`replay-icon ${replay.successful ? 'success' : 'failed'}`}>{replay.successful ? <Check size={16} /> : <X size={16} />}</span><span className="replay-main"><strong>Replay {shortId(replay.id)}</strong><small>Evento {shortId(replay.eventId)} · {formatDate(replay.attemptedAt)}</small></span><span className={replay.successful ? 'success-text' : 'danger-text'}>{replay.responseStatus ? `HTTP ${replay.responseStatus}` : replay.errorCode || 'Falha'}</span><span className="duration-label">{replay.durationMs} ms</span><ChevronRight size={15} /></button>)}</div> : <EmptyState icon={<History size={22} />} title="Nenhum Replay ainda" description="Execute um Replay a partir de um evento para ver o resultado aqui." />}</Card>
    </>}
  </>;
}
