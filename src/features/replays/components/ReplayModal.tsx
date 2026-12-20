import { useEffect, useState } from 'react';
import { LoaderCircle, RefreshCw, X } from 'lucide-react';
import { Button } from '../../../ui';
import { shortId } from '../../../shared/lib/formatters';

export function ReplayModal({ eventId, loading, onClose, onSubmit }: { eventId: number | null; loading: boolean; onClose: () => void; onSubmit: (destination: string) => void }) {
  const [destination, setDestination] = useState('');
  useEffect(() => { setDestination(''); }, [eventId]);
  if (eventId === null) return null;
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="replay-title"><div className="modal-head"><div><h2 id="replay-title">Executar Replay</h2><p>Evento {shortId(eventId)} · chamada síncrona</p></div><button type="button" className="icon-button" onClick={onClose} aria-label="Fechar"><X size={18} /></button></div><form className="form-stack" onSubmit={(event) => { event.preventDefault(); onSubmit(destination.trim()); }}><label>Destino alternativo <span className="optional-label">Opcional</span><input type="url" value={destination} onChange={(event) => setDestination(event.target.value)} placeholder="Usar destino configurado no endpoint" /></label><p className="form-hint">Deixe em branco para usar o destino padrão do endpoint. URLs locais e privadas são bloqueadas pela API.</p><div className="modal-actions"><Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button><Button type="submit" disabled={loading}>{loading ? <LoaderCircle size={15} className="spin" /> : <RefreshCw size={15} />} Enviar Replay</Button></div></form></div></div>;
}
