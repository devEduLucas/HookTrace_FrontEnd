import { Activity, ChevronRight } from 'lucide-react';
import type { EventSummary } from '../../../api';
import { MethodBadge, EmptyState } from '../../../shared/components/feedback';
import { formatBytes, formatDate, shortId } from '../../../shared/lib/formatters';

export function EventTable({ events, onSelect }: { events: EventSummary[]; onSelect: (id: number) => void }) {
  if (!events.length) return <EmptyState icon={<Activity size={22} />} title="Nenhum evento recebido" description="Crie um endpoint e envie sua primeira requisição para começar." />;
  return <div className="table-scroll"><table className="data-table"><thead><tr><th>Evento</th><th>Endpoint</th><th>Método</th><th>Payload</th><th>Recebido em</th><th /></tr></thead><tbody>{events.map((event) => <tr key={event.id} onClick={() => onSelect(event.id)} tabIndex={0} onKeyDown={(key) => { if (key.key === 'Enter') onSelect(event.id); }}><td><strong>{shortId(event.id)}</strong><small>{event.contentType || 'Tipo desconhecido'}</small></td><td>{event.endpointName || shortId(event.endpointId)}</td><td><MethodBadge method={event.httpMethod} /></td><td>{formatBytes(event.contentLength)}</td><td>{formatDate(event.receivedAt)}</td><td><ChevronRight size={16} /></td></tr>)}</tbody></table></div>;
}
