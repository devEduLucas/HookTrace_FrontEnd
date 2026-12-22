import { ChevronRight, Globe2, MoreHorizontal, Plus, Webhook } from 'lucide-react';
import type { Endpoint } from '../../../api';
import { Button } from '../../../ui';
import {
  Card, EmptyState, ErrorState, LoadingState, PageHeading, StatusBadge,
} from '../../../shared/components/feedback';
import { formatDate } from '../../../shared/lib/formatters';

export function EndpointsPage({ endpoints, loading, error, onRetry, onCreate, onOpen }: {
  endpoints: Endpoint[]; loading: boolean; error: string; onRetry: () => void; onCreate: () => void; onOpen: (id: number) => void;
}) {
  return <><PageHeading title="Endpoints" description="Gerencie os pontos de captura das suas integrações." actions={<span data-tour="endpoint-create"><Button onClick={onCreate}><Plus size={16} /> Criar endpoint</Button></span>} />{error && <ErrorState message={error} onRetry={onRetry} />}<div data-tour="endpoint-list">{loading ? <LoadingState /> : endpoints.length ? <div className="endpoint-grid">{endpoints.map((endpoint) => <button type="button" className="endpoint-card" key={endpoint.id} onClick={() => onOpen(endpoint.id)}><div className="endpoint-card-head"><span className="endpoint-icon"><Webhook size={20} /></span><StatusBadge active={endpoint.active} /><MoreHorizontal size={18} className="subtle-icon" /></div><h3>{endpoint.name}</h3><p>{endpoint.description || 'Sem descrição'}</p><div className="endpoint-address"><Globe2 size={13} /><span>{endpoint.destinationUrl || 'Destino não configurado'}</span></div><div className="endpoint-card-foot"><span>Criado em {formatDate(endpoint.createdAt, false)}</span><ChevronRight size={15} /></div></button>)}</div> : <Card><EmptyState icon={<Webhook size={22} />} title="Nenhum endpoint criado" description="Crie seu primeiro endpoint para gerar uma URL e começar a receber webhooks." action={<Button onClick={onCreate}><Plus size={15} /> Criar endpoint</Button>} /></Card>}</div></>;
}
