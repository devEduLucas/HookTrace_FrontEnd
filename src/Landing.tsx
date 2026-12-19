import { Fragment, useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { ArrowRight, ExternalLink, Lock, RefreshCw, Send, ShieldCheck, Webhook } from 'lucide-react';
import { Button, CountUp, Logo, MethodBadge, ThemeToggle, type Theme } from './ui';
import { reveal, useReveal } from './motion';
import './landing.css';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Words({ text, start = 0 }: { text: string; start?: number }) {
  return <>{text.split(' ').map((word, index) => <Fragment key={index}>{index > 0 && ' '}<span style={{ '--i': start + index } as CSSProperties}>{word}</span></Fragment>)}</>;
}

function useInView(ref: RefObject<Element | null>) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (!('IntersectionObserver' in window)) { setSeen(true); return; }
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setSeen(true); observer.disconnect(); } }, { threshold: 0.4 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return seen;
}

const SAMPLES = [
  { method: 'POST', name: 'payment.succeeded', size: '618 B', body: '{\n  "event": "payment.succeeded",\n  "amount": 149.90,\n  "currency": "BRL"\n}' },
  { method: 'POST', name: 'order.created', size: '1.2 KB', body: '{\n  "event": "order.created",\n  "order": 4821,\n  "items": 3\n}' },
  { method: 'POST', name: 'repo.push', size: '2.4 KB', body: '{\n  "ref": "refs/heads/main",\n  "commits": 2\n}' },
  { method: 'PUT', name: 'inventory.updated', size: '312 B', body: '{\n  "sku": "CAM-204",\n  "stock": 18\n}' },
  { method: 'POST', name: 'invoice.failed', size: '540 B', body: '{\n  "event": "invoice.failed",\n  "attempt": 2\n}' },
];

function LiveFeed() {
  const [items, setItems] = useState(() => [2, 1, 0].map((index) => ({ ...SAMPLES[index], id: 982 + index })));
  const counter = useRef(3);
  useEffect(() => {
    if (reducedMotion()) return;
    const timer = window.setInterval(() => {
      const n = counter.current++;
      setItems((current) => [{ ...SAMPLES[n % SAMPLES.length], id: 982 + n }, ...current].slice(0, 4));
    }, 2600);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <div className="lp-feed">
      <div className="lp-feed-bar"><span className="lp-live" />Exemplo simulado<code>/ingest/••••••••••</code></div>
      <ul className="lp-feed-list">{items.map((item) => <li key={item.id}><MethodBadge method={item.method} /><strong>{item.name}</strong><span>{item.size}</span><em>#{item.id}</em></li>)}</ul>
      <pre className="lp-feed-body" key={items[0].id}>{items[0].body}</pre>
    </div>
  );
}

const CMD = 'curl -X POST "$URL_DE_CAPTURA" \\\n  -H "Content-Type: application/json" \\\n  -d \'{"event":"order.created"}\'';

function CaptureTerminal() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref);
  const [chars, setChars] = useState(0);
  const [done, setDone] = useState(false);
  const reduced = reducedMotion();
  useEffect(() => {
    if (!seen || reduced) return;
    let index = 0;
    let wait = 0;
    const timer = window.setInterval(() => {
      index += 2;
      setChars(Math.min(index, CMD.length));
      if (index >= CMD.length) { window.clearInterval(timer); wait = window.setTimeout(() => setDone(true), 350); }
    }, 22);
    return () => { window.clearInterval(timer); window.clearTimeout(wait); };
  }, [seen, reduced]);
  const shown = reduced ? CMD.length : chars;
  const finished = reduced ? seen : done;
  return (
    <div className="lp-term" ref={ref}>
      <pre>{CMD.slice(0, shown)}{!finished && <span className="lp-caret" />}</pre>
      {finished && <div className="lp-response"><span className="lp-chip ok">202 Accepted</span><span>Evento #985 salvo</span></div>}
    </div>
  );
}

const TABS = { payload: 'Payload', headers: 'Headers', query: 'Query' } as const;
const ROWS: Record<'headers' | 'query', [string, string, boolean][]> = {
  headers: [['Content-Type', 'application/json', false], ['User-Agent', 'Webhook-Client/1.0', false], ['Authorization', '••••••••••', true], ['X-Signature', '••••••••••', true], ['X-Request-Id', 'req_99f2k8d1', false]],
  query: [['source', 'checkout', false], ['reference', 'order_9281', false], ['api_key', '••••••••••', true]],
};

function InspectorDemo() {
  const [tab, setTab] = useState<keyof typeof TABS>('payload');
  return (
    <div className="lp-panel">
      <div className="lp-panel-head"><div><MethodBadge method="POST" /><strong>order.created</strong></div><span>618 B</span></div>
      <div className="inspector-tabs">{(Object.keys(TABS) as (keyof typeof TABS)[]).map((key) => <button type="button" key={key} className={tab === key ? 'selected' : ''} onClick={() => setTab(key)}>{TABS[key]}</button>)}</div>
      <div className="lp-panel-body" key={tab}>
        {tab === 'payload'
          ? <pre className="inspector-code">{'{\n  "event": "order.created",\n  "order": {\n    "id": 4821,\n    "total": 149.90,\n    "currency": "BRL"\n  }\n}'}</pre>
          : <div className="lp-rows">{ROWS[tab].map(([key, value, masked]) => <div key={key}><span>{key}</span><span className={masked ? 'lp-mask' : ''}>{value}</span></div>)}</div>}
      </div>
    </div>
  );
}

const OUTCOMES = {
  ok: { label: '200 OK', tone: 'ok', title: 'Replay concluído', status: 'HTTP 200', ms: 142, body: '{\n  "received": true\n}' },
  bad: { label: '502', tone: 'warn', title: 'Destino respondeu com erro', status: 'HTTP 502', ms: 814, body: '{\n  "error": "bad_gateway"\n}' },
  timeout: { label: 'Timeout', tone: 'danger', title: 'Sem resposta do destino', status: 'Sem HTTP', ms: 10004, body: '' },
} as const;

function ReplayDemo() {
  const [state, setState] = useState<keyof typeof OUTCOMES>('ok');
  const outcome = OUTCOMES[state];
  return (
    <div className="lp-panel">
      <div className="lp-panel-head"><div><Send size={15} /><strong>Replay do evento #985</strong></div>
        <div className="lp-seg">{(Object.keys(OUTCOMES) as (keyof typeof OUTCOMES)[]).map((key) => <button type="button" key={key} className={`${state === key ? 'on' : ''} ${OUTCOMES[key].tone}`} onClick={() => setState(key)}>{OUTCOMES[key].label}</button>)}</div></div>
      <div className="lp-panel-body" key={state}>
        <div className={`lp-result ${outcome.tone}`}><div><strong>{outcome.title}</strong><span>{outcome.status}</span></div><b><CountUp value={outcome.ms} /> ms</b></div>
        {outcome.body && <pre className="inspector-code">{outcome.body}</pre>}
      </div>
    </div>
  );
}

const STEPS = [
  { title: 'Crie um endpoint', text: 'Dê um nome e copie a URL de captura. Ela é exibida uma única vez.' },
  { title: 'Conecte o serviço', text: 'Cole a URL no serviço que envia os webhooks.' },
  { title: 'Inspecione os eventos', text: 'Filtre por método e período e abra headers, query e payload.' },
  { title: 'Reenvie com Replay', text: 'Envie o evento ao seu destino e veja a resposta na hora.' },
];

function Workflow() {
  const ref = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const list = ref.current;
    if (!list) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const box = list.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (window.innerHeight * 0.65 - box.top) / box.height));
      list.style.setProperty('--p', String(progress));
      list.querySelectorAll('li').forEach((item, index, all) => item.classList.toggle('on', progress >= index / all.length + 0.02));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(frame); };
  }, []);
  return <ol className="lp-steps" ref={ref}>{STEPS.map((step, index) => <li key={step.title}><span>{index + 1}</span><h3>{step.title}</h3><p>{step.text}</p></li>)}</ol>;
}

const GUARANTEES = [
  { icon: <Lock size={20} />, title: 'URL secreta', text: 'O token aparece uma vez. Se vazar, rotacione e a URL anterior deixa de funcionar.' },
  { icon: <ShieldCheck size={20} />, title: 'Headers mascarados', text: 'Authorization e assinaturas são ocultados na inspeção.' },
  { icon: <Webhook size={20} />, title: 'Evento original intacto', text: 'O Replay nunca altera o payload nem os headers capturados.' },
  { icon: <RefreshCw size={20} />, title: 'Replay só para destinos públicos', text: 'URLs locais e privadas são bloqueadas pela API.' },
];

export default function LandingPage({ theme, onToggleTheme, onNavigate }: { theme: Theme; onToggleTheme: () => void; onNavigate: (path: string) => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal();
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      root.style.setProperty('--sy', String(y));
      root.style.setProperty('--progress', String(max > 0 ? y / max : 0));
      root.classList.toggle('scrolled', y > 8);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame); };
  }, []);
  return (
    <div className="lp" ref={rootRef}>
      <div className="lp-progress" />
      <header className="lp-header"><div className="lp-header-in">
        <button type="button" onClick={() => onNavigate('/')} aria-label="HookTrace"><Logo /></button>
        <nav className="lp-nav"><a href="#captura">Captura</a><a href="#inspector">Inspector</a><a href="#replay">Replay</a><a href="#fluxo">Como funciona</a></nav>
        <div className="lp-actions"><ThemeToggle theme={theme} onToggle={onToggleTheme} /><Button variant="ghost" size="sm" onClick={() => onNavigate('/login')}>Entrar</Button><Button size="sm" onClick={() => onNavigate('/register')}>Criar conta</Button></div>
      </div></header>

      <section className="lp-hero"><div className="lp-wrap lp-hero-grid">
        <div>
          <h1 className="lp-h1 lp-split" data-split><Words text="Entenda" /> <em><Words text="cada requisição." start={1} /></em></h1>
          <p className="lp-lead" {...reveal(2)}>Receba webhooks em uma URL sua, veja cada detalhe da requisição e reenvie o evento quando o seu código estiver corrigido.</p>
          <div className="lp-cta-row" {...reveal(3)}><Button size="lg" onClick={() => onNavigate('/register')}>Começar gratuitamente <ArrowRight size={16} /></Button><Button size="lg" variant="secondary" onClick={() => onNavigate('/login')}>Entrar</Button></div>
        </div>
        <div {...reveal(2, 'right')}><div className="lp-parallax"><LiveFeed /></div></div>
      </div></section>

      <section className="lp-section" id="captura"><div className="lp-wrap lp-two">
        <div className="lp-col-copy">
          <h2 className="lp-h2 lp-split" data-split><Words text="Uma URL para cada integração." /></h2>
          <p className="lp-copy" {...reveal(1)}>Crie um endpoint, cole a URL no serviço que envia os webhooks e cada requisição é salva exatamente como chegou.</p>
          <ul className="lp-list" {...reveal(2)}><li>URL secreta, exibida uma única vez</li><li>Rotação de token quando precisar</li><li>Endpoint pausado não captura novas requisições</li></ul>
        </div>
        <div {...reveal(1, 'right')}><CaptureTerminal /></div>
      </div></section>

      <section className="lp-section lp-alt" id="inspector"><div className="lp-wrap lp-two rev">
        <div className="lp-col-copy">
          <h2 className="lp-h2 lp-split" data-split><Words text="Veja o que chegou, byte a byte." /></h2>
          <p className="lp-copy" {...reveal(1)}>Método, headers, query string e payload em um só lugar. Dados sensíveis ficam mascarados.</p>
          <ul className="lp-list" {...reveal(2)}><li>Payload JSON, texto ou binário</li><li>Query string original preservada</li><li>Filtros por endpoint, método e período</li></ul>
        </div>
        <div {...reveal(1, 'left')}><InspectorDemo /></div>
      </div></section>

      <section className="lp-section" id="replay"><div className="lp-wrap lp-two">
        <div className="lp-col-copy">
          <h2 className="lp-h2 lp-split" data-split><Words text="Corrigiu o bug? Reenvie o evento." /></h2>
          <p className="lp-copy" {...reveal(1)}>Execute o Replay para o destino padrão do endpoint ou para outra URL e veja o resultado na hora.</p>
          <ul className="lp-list" {...reveal(2)}><li>Sucesso, erro HTTP e timeout aparecem de forma distinta</li><li>Cada tentativa fica no histórico</li><li>Nada é reenviado automaticamente</li></ul>
        </div>
        <div {...reveal(1, 'right')}><ReplayDemo /></div>
      </div></section>

      <section className="lp-section lp-alt" id="fluxo"><div className="lp-wrap">
        <h2 className="lp-h2 lp-split lp-center" data-split><Words text="Do primeiro webhook ao Replay." /></h2>
        <Workflow />
      </div></section>

      <section className="lp-section"><div className="lp-wrap">
        <h2 className="lp-h2 lp-split lp-center" data-split><Words text="Seus dados continuam sob controle." /></h2>
        <div className="lp-grid">{GUARANTEES.map((item, index) => <div className="lp-card" key={item.title} {...reveal(index % 2, index % 2 ? 'right' : 'left')}><span className="lp-icon">{item.icon}</span><h3>{item.title}</h3><p>{item.text}</p></div>)}</div>
      </div></section>

      <section className="lp-wrap lp-final" {...reveal(0, 'scale')}>
        <h2 className="lp-h2">Pronto para ver cada requisição?</h2>
        <Button size="lg" onClick={() => onNavigate('/register')}>Criar minha conta <ArrowRight size={16} /></Button>
      </section>

      <footer className="lp-footer"><div className="lp-wrap"><Logo /><a href="https://github.com/devEduLucas/HookTrace_Backend/blob/main/docs/API.md" target="_blank" rel="noreferrer">Documentação da API <ExternalLink size={13} /></a></div></footer>
    </div>
  );
}
