import { ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import type { Endpoint, EventPage } from '../../../api';
import type { EventFilters } from '../../../app/types';
import { Button } from '../../../ui';
import {
  Card, ErrorState, LoadingState, PageHeading,
} from '../../../shared/components/feedback';
import { EventTable } from '../components/EventTable';

export function EventsPage({ page, endpoints, filters, loading, error, onFiltersChange, onSelect, onPageChange, onRetry }: {
  page: EventPage | null; endpoints: Endpoint[]; filters: EventFilters; loading: boolean; error: string;
  onFiltersChange: (filters: EventFilters) => void; onSelect: (id: number) => void; onPageChange: (page: number) => void; onRetry: () => void;
}) {
  return <>
    <PageHeading title="Eventos" description="Histórico de todas as requisições recebidas pelos seus endpoints." actions={<span className="result-count">{page?.totalElements ?? 0} eventos</span>} />
    <div data-tour="events-filters"><Card className="filters-panel">
      <div className="filter-label"><Filter size={15} /> Filtros</div>
      <div className="filters-row">
        <label>Endpoint<select value={filters.endpointId} onChange={(event) => onFiltersChange({ ...filters, endpointId: event.target.value, page: 0 })}><option value="all">Todos os endpoints</option>{endpoints.map((endpoint) => <option value={endpoint.id} key={endpoint.id}>{endpoint.name}</option>)}</select></label>
        <label>Método HTTP<select value={filters.httpMethod} onChange={(event) => onFiltersChange({ ...filters, httpMethod: event.target.value, page: 0 })}><option value="">Todos os métodos</option>{['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((method) => <option key={method}>{method}</option>)}</select></label>
        <label>De<input type="datetime-local" value={filters.from} onChange={(event) => onFiltersChange({ ...filters, from: event.target.value, page: 0 })} /></label>
        <label>Até<input type="datetime-local" min={filters.from || undefined} value={filters.to} onChange={(event) => onFiltersChange({ ...filters, to: event.target.value, page: 0 })} /></label>
        <Button variant="secondary" size="md" onClick={() => onFiltersChange({ endpointId: 'all', httpMethod: '', from: '', to: '', page: 0 })}>Limpar</Button>
      </div>
      {(filters.from || filters.to) && !(filters.from && filters.to) && <p className="form-hint filter-hint">Selecione as duas datas para aplicar o período.</p>}
    </Card></div>
    {error && <ErrorState message={error} onRetry={onRetry} />}
    <div data-tour="events-table">{loading && !page ? <LoadingState /> : <Card className="table-panel"><EventTable events={page?.content || []} onSelect={onSelect} />{page && page.totalPages > 1 && <div className="pagination"><span>Página {page.page + 1} de {page.totalPages}</span><div><Button size="sm" variant="secondary" disabled={page.page <= 0} onClick={() => onPageChange(page.page - 1)}><ChevronLeft size={15} /> Anterior</Button><Button size="sm" variant="secondary" disabled={!page.hasNext} onClick={() => onPageChange(page.page + 1)}>Próxima <ChevronRight size={15} /></Button></div></div>}</Card>}</div>
  </>;
}
