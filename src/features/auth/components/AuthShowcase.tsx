import { Check, Webhook } from 'lucide-react';
import type { CSSProperties } from 'react';
import { Logo } from '../../../ui';
import { SHOWCASE_PACKETS, SHOWCASE_POINTS } from '../data/content';

export function AuthShowcase() {
  return (
    <aside className="au-show">
      <svg className="au-grid" aria-hidden="true"><defs><pattern id="au-grid" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M36 0H0V36" fill="none" stroke="currentColor" strokeWidth=".7" /></pattern></defs><rect width="100%" height="100%" fill="url(#au-grid)" /></svg>
      <div className="au-show-logo"><Logo /></div>
      <div className="au-orb" aria-hidden="true">
        {[0, 1, 2].map((i) => <span key={i} className="au-ring" style={{ '--i': i } as CSSProperties} />)}
        {SHOWCASE_PACKETS.map((packet) => <span key={packet.label} className="au-packet" style={{ '--x': packet.x, '--y': packet.y, '--d': `${packet.delay}s` } as CSSProperties}>{packet.label}</span>)}
        <span className="brand-mark au-core"><Webhook size={36} strokeWidth={2.4} /></span>
      </div>
      <div className="au-show-copy">
        <h2>Understand <em>every request.</em></h2>
        <ul>{SHOWCASE_POINTS.map((point) => <li key={point}><Check size={15} />{point}</li>)}</ul>
      </div>
    </aside>
  );
}
