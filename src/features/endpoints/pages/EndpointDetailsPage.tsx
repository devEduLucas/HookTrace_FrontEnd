import { useEffect, useState, type FormEvent } from 'react';
import {
  ChevronLeft, Copy, KeyRound, LoaderCircle, RefreshCw, Send, Webhook,
  Settings2, Trash2,
} from 'lucide-react';
import { API_BASE_URL, type Endpoint } from '../../../api';
import { Button } from '../../../ui';
import {
  Card, EmptyState, ErrorState, LoadingState, PageHeading, StatusBadge,
} from '../../../shared/components/feedback';
import { formatDate } from '../../../shared/lib/formatters';

export function EndpointDetailsPage({ endpoint, loading, error, onRetry, onSave, onDelete, onRotate, onSetDestination, onClearDestination, captureUrl, onCopy }: {
  endpoint: Endpoint | null; loading: boolean; error: string; onRetry: () => void;
  onSave: (values: { name: string; description: string; active: boolean }) => Promise<void>;
  onDelete: () => Promise<void>; onRotate: () => Promise<void>; onSetDestination: (url: string) => Promise<void>;
  onClearDestination: () => Promise<void>; captureUrl: string; onCopy: (text: string) => void;
}) {
  const [name, setName] = useState(endpoint?.name || '');
  const [description, setDescription] = useState(endpoint?.description || '');
  const [active, setActive] = useState(endpoint?.active ?? true);
  const [destination, setDestination] = useState(endpoint?.destinationUrl || '');
  const [saving, setSaving] = useState(false);
  useEffect(() => { setName(endpoint?.name || ''); setDescription(endpoint?.description || ''); setActive(endpoint?.active ?? true); setDestination(endpoint?.destinationUrl || ''); }, [endpoint?.id, endpoint?.name, endpoint?.description, endpoint?.active, endpoint?.destinationUrl]);
  if (loading && !endpoint) return <LoadingState />;
  if (error && !endpoint) return <ErrorState message={error} onRetry={onRetry} />;
  if (!endpoint) return <EmptyState icon={<Webhook size={22} />} title="Endpoint não encontrado" description="Ele pode ter sido removido ou não pertence à sua conta." />;
  const save = async (event: FormEvent) => { event.preventDefault(); setSaving(true); try { await onSave({ name: name.trim(), description: description.trim(), active }); } finally { setSaving(false); } };
  const saveDestination = async (event: FormEvent) => { event.preventDefault(); setSaving(true); try { await onSetDestination(destination.trim()); } finally { setSaving(false); } };
  return <><div className="back-line"><a href="/app/endpoints" onClick={(event) => { event.preventDefault(); history.pushState({}, '', '/app/endpoints'); window.dispatchEvent(new PopStateEvent('popstate')); }}><ChevronLeft size={15} /> Endpoints</a><span>/</span><span>{endpoint.name}</span></div><PageHeading title={endpoint.name} description={endpoint.description || 'Configuração do endpoint de captura.'} actions={<StatusBadge active={endpoint.active} />} />{error && <ErrorState message={error} onRetry={onRetry} />}<div className="detail-grid"><div className="detail-main"><div data-tour="endpoint-settings"><Card><div className="panel-heading"><div><h2>Configurações</h2><p>Informações básicas do endpoint.</p></div><Settings2 size={18} className="subtle-icon" /></div><form className="form-stack" onSubmit={save}><label>Nome do endpoint<input value={name} onChange={(event) => setName(event.target.value)} required maxLength={100} /></label><label>Descrição<textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={3} maxLength={500} /></label><label className="switch-row"><span><strong>Endpoint ativo</strong><small>Quando desativado, novas requisições não serão capturadas.</small></span><input type="checkbox" checked={active} onChange={(event) => setActive(event.target.checked)} /></label><div className="form-actions"><Button type="submit" disabled={saving || !name.trim()}>{saving ? <LoaderCircle size={15} className="spin" /> : null} Salvar alterações</Button><Button type="button" variant="danger" onClick={() => { if (window.confirm('Excluir este endpoint e os eventos associados?')) void onDelete(); }}><Trash2 size={15} /> Excluir</Button></div></form></Card></div><div data-tour="endpoint-capture"><Card><div className="panel-heading"><div><h2>URL de captura</h2><p>Use esta URL no serviço que enviará os webhooks.</p></div><KeyRound size={18} className="subtle-icon" /></div>{captureUrl ? <div className="one-time-token"><div><strong>Nova URL gerada</strong><p>Copie agora. O token não poderá ser consultado novamente.</p></div><code>{captureUrl}</code><Button onClick={() => onCopy(captureUrl)}><Copy size={15} /> Copiar URL</Button></div> : <div className="capture-info"><div><span className="capture-url-placeholder">{API_BASE_URL}/ingest/••••••••••••</span><small>Por segurança, a URL completa não é exibida após a criação.</small></div><Button variant="secondary" onClick={() => { if (window.confirm('Gerar uma nova URL? A URL anterior será invalidada imediatamente.')) void onRotate(); }}><RefreshCw size={15} /> Rotacionar token</Button></div>}</Card></div></div><div className="detail-side"><div data-tour="endpoint-destination"><Card><div className="panel-heading"><div><h2>Destino de Replay</h2><p>URL para receber reenvios deste endpoint.</p></div><Send size={17} className="subtle-icon" /></div><form className="form-stack" onSubmit={saveDestination}><label>URL de destino<input type="url" value={destination} onChange={(event) => setDestination(event.target.value)} placeholder="https://api.exemplo.com/webhook" /></label><Button type="submit" className="full-width" disabled={saving || !destination.trim()}>Salvar destino</Button>{endpoint.destinationUrl && <Button type="button" variant="ghost" className="full-width" onClick={() => { if (window.confirm('Remover o destino padrão deste endpoint?')) { setDestination(''); void onClearDestination(); } }}>Remover destino</Button>}</form></Card></div><Card><h2>Detalhes</h2><div className="meta-list"><div><span>ID</span><strong>{endpoint.id}</strong></div><div><span>Criado em</span><strong>{formatDate(endpoint.createdAt)}</strong></div><div><span>Atualizado em</span><strong>{formatDate(endpoint.updatedAt)}</strong></div><div><span>Status</span><StatusBadge active={endpoint.active} /></div></div></Card></div></div></>;
}
