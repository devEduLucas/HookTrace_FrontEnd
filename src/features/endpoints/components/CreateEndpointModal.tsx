import { useEffect, useState } from 'react';
import { CheckCircle2, Copy, LoaderCircle, Plus, X } from 'lucide-react';
import type { CreatedEndpoint } from '../../../api';
import { Button } from '../../../ui';

export function CreateEndpointModal({ open, loading, created, onClose, onCreate, onCopy }: {
  open: boolean; loading: boolean; created: CreatedEndpoint | null; onClose: () => void; onCreate: (name: string, description: string) => void; onCopy: (value: string) => void;
}) {
  const [name, setName] = useState(''); const [description, setDescription] = useState('');
  useEffect(() => { if (open) { setName(''); setDescription(''); } }, [open]);
  if (!open) return null;
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="create-endpoint-title"><div className="modal-head"><div><h2 id="create-endpoint-title">{created ? 'Endpoint criado' : 'Novo endpoint'}</h2><p>{created ? 'Copie a URL de captura antes de fechar.' : 'Configure um novo ponto de captura.'}</p></div><button type="button" className="icon-button" onClick={onClose} aria-label="Fechar"><X size={18} /></button></div>{created ? <div className="created-endpoint"><div className="success-callout"><CheckCircle2 size={19} /><strong>Seu endpoint está pronto.</strong></div><label>URL de captura</label><code>{created.captureUrl}</code><p>Essa URL contém um token secreto e só será exibida agora.</p><Button className="full-width" onClick={() => onCopy(created.captureUrl)}><Copy size={15} /> Copiar URL</Button></div> : <form className="form-stack" onSubmit={(event) => { event.preventDefault(); onCreate(name.trim(), description.trim()); }}><label>Nome<input required value={name} onChange={(event) => setName(event.target.value)} maxLength={100} placeholder="Ex.: Pagamentos" /></label><label>Descrição<textarea rows={3} value={description} onChange={(event) => setDescription(event.target.value)} maxLength={500} placeholder="Descreva de onde virão os webhooks" /></label><div className="modal-actions"><Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button><Button type="submit" disabled={loading || !name.trim()}>{loading ? <LoaderCircle size={15} className="spin" /> : <Plus size={15} />} Criar endpoint</Button></div></form>}</div></div>;
}
