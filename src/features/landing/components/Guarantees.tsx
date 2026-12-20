import { Lock, RefreshCw, ShieldCheck, Webhook } from 'lucide-react';
import { reveal } from '../../../motion';
import { GUARANTEES } from '../data/content';
import { Words } from './Words';

const ICONS = { lock: Lock, shield: ShieldCheck, webhook: Webhook, refresh: RefreshCw };

export function Guarantees() {
  return (
    <section className="lp-section" id="garantias" data-spy><div className="lp-wrap">
      <h2 className="lp-h2 lp-head lp-split" data-split><Words text="Seus dados continuam sob controle." /></h2>
      <div className="lp-grid">{GUARANTEES.map((item, index) => { const Icon = ICONS[item.icon]; return <div className="lp-card" key={item.title} {...reveal(index)}><span className="lp-icon"><Icon size={20} /></span><h3>{item.title}</h3><p>{item.text}</p></div>; })}</div>
    </div></section>
  );
}
