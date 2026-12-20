import { useEffect, useState } from 'react';
import { MethodBadge } from '../../../ui';
import { prefersReducedMotion } from '../../../motion';
import { FLOW_PATHS, FLOW_SOURCES, SAMPLES } from '../data/content';

export function HeroVisual() {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const timer = window.setInterval(() => setN((value) => value + 1), 3200);
    return () => window.clearInterval(timer);
  }, []);
  const sample = SAMPLES[n % SAMPLES.length];
  const id = 985 + n;
  return (
    <div className="lp-hero-card">
      <div className="lp-flow-bar"><span className="lp-live" /><span>CAPTURA ATIVA</span><code>/ingest/••••••••••</code></div>
      <svg className="lp-flow" viewBox="0 0 560 220" role="img" aria-label="Três serviços enviam webhooks ao HookTrace, que encaminha o replay ao seu backend">
        {FLOW_PATHS.map((d, i) => <path key={`t${i}`} d={d} className="lp-track" strokeDasharray={i === 3 ? '4 4' : undefined} />)}
        {FLOW_PATHS.map((d, i) => <path key={`b${i}`} d={d} className="lp-beam" pathLength={100} style={{ animationDelay: `${i * 0.7}s` }} />)}
        {FLOW_SOURCES.map((source) => (
          <g key={source.name} transform={`translate(8, ${source.y})`} className="lp-node">
            <rect width="114" height="40" rx="8" />
            <circle cx="18" cy="20" r="4" className={`dot-${source.tone}`} />
            <text x="30" y="18" className="n-title">{source.name}</text>
            <text x="30" y="31" className="n-sub">{source.route}</text>
          </g>
        ))}
        <g transform="translate(268, 72)" className="lp-core">
          <rect x="-8" y="-8" width="84" height="92" rx="18" className="halo" />
          <rect width="68" height="76" rx="14" className="main" />
          <image
            href="/favicon.svg"
            x="13"
            y="5"
            width="42"
            height="42"
            preserveAspectRatio="xMidYMid meet"
          />
          <text x="34" y="64" textAnchor="middle" className="n-title">HookTrace</text>
        </g>
        <g transform="translate(442, 82)" className="lp-node lp-target">
          <rect width="110" height="56" rx="10" />
          <text x="12" y="21" className="n-accent">REPLAY</text>
          <text x="12" y="36" className="n-title">Seu backend</text>
          <text x="12" y="48" className="n-ok">200 OK • 142 ms</text>
        </g>
      </svg>
      <div className="lp-evt" key={n}>
        <div className="lp-evt-head"><div><MethodBadge method={sample.method} /><strong>{sample.name}</strong></div><div><span>{sample.size}</span><span className="lp-chip ok">Capturado e salvo</span></div></div>
        <div className="lp-evt-grid">
          <div className="lp-evt-box"><small>HEADERS</small>
            <div><span>Content-Type</span><span className="acc">application/json</span></div>
            <div><span>{sample.signature}</span><span className="lp-mask">mascarado</span></div>
            <div><span>X-Request-Id</span><span>req_{(99000 + id).toString(36)}</span></div>
          </div>
          <div className="lp-evt-box"><small>CORPO JSON</small><pre>{sample.body}</pre></div>
        </div>
      </div>
    </div>
  );
}
