import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import {
  Activity, ArrowRight, ArrowUpRight, Bell, Check, CheckCircle2,
  ChevronLeft, ChevronRight, CircleHelp, Code2, Copy, ExternalLink, Eye, FileJson,
  Filter, Globe2, History, Home, KeyRound, LoaderCircle, LockKeyhole, LogOut, Menu, Moon, MoreHorizontal,
  Plus, RefreshCw, Search, Send, Settings2, ShieldCheck, Sun, Terminal,
  Trash2, Webhook, X, Zap,
} from 'lucide-react';
import {
  api, API_BASE_URL, clearSession, decodePayload, hasSession,
  type CreatedEndpoint, type DashboardResponse, type Endpoint, type EventDetail,
  type EventPage, type EventSummary, type ReplayAttempt, type ReplaySummary, type User,
} from './api';

type Theme = 'dark' | 'light';
type Route =
  | { kind: 'landing' }
  | { kind: 'auth'; mode: 'login' | 'register' | 'forgot-password' | 'reset-password' }
  | { kind: 'dashboard' | 'endpoints' | 'events' | 'replays' }
  | { kind: 'endpoint'; id: number }
  | { kind: 'event'; id: number }
  | { kind: 'not-found' };

type EventFilters = { endpointId: string; httpMethod: string; from: string; to: string; page: number };
type Toast = { id: number; title: string; message?: string; kind: 'success' | 'error' | 'info' };

function routeFromPath(path: string): Route {
  if (path === '/' || path === '') return { kind: 'landing' };
  if (path === '/login') return { kind: 'auth', mode: 'login' };
  if (path === '/register') return { kind: 'auth', mode: 'register' };
  if (path === '/forgot-password') return { kind: 'auth', mode: 'forgot-password' };
  if (path === '/reset-password') return { kind: 'auth', mode: 'reset-password' };
  if (path === '/app' || path === '/app/dashboard') return { kind: 'dashboard' };
  if (path === '/app/endpoints') return { kind: 'endpoints' };
  if (path === '/app/events') return { kind: 'events' };
  if (path === '/app/replays') return { kind: 'replays' };
  const endpointMatch = path.match(/^\/app\/endpoints\/(\d+)$/);
  if (endpointMatch) return { kind: 'endpoint', id: Number(endpointMatch[1]) };
  const eventMatch = path.match(/^\/app\/events\/(\d+)$/);
  if (eventMatch) return { kind: 'event', id: Number(eventMatch[1]) };
  return { kind: 'not-found' };
}

function formatDate(value?: string | null, withTime = true): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', withTime
    ? { dateStyle: 'medium', timeStyle: 'short' }
    : { dateStyle: 'medium' }).format(date);
}

function formatBytes(value = 0): string {
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / (1024 * 1024)).toFixed(2)} MB`;
}

function shortId(id: number | string): string {
  return `#${id}`;
}

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="brand-lockup">
      <span className="brand-mark"><Webhook size={compact ? 18 : 20} strokeWidth={2.4} /></span>
      {!compact && <span className="brand-name">Hook<span>Trace</span></span>}
    </span>
  );
}

function ThemeToggle({ theme, onToggle }: { theme: Theme; onToggle: () => void }) {
  return (
    <button className="icon-button theme-toggle" type="button" onClick={onToggle} aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'} title={theme === 'dark' ? 'Tema claro' : 'Tema escuro'}>
      {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  );
}

function Button({ children, variant = 'primary', size = 'md', className = '', disabled, ...props }: {
  children: ReactNode; variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; size?: 'sm' | 'md' | 'lg'; className?: string; disabled?: boolean;
  type?: 'button' | 'submit' | 'reset'; onClick?: () => void;
}) {
  return <button className={`btn btn-${variant} btn-${size} ${className}`} disabled={disabled} {...props}>{children}</button>;
}

function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`panel ${className}`}>{children}</section>;
}

function PageHeading({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  );
}

function MethodBadge({ method }: { method: string }) {
  return <span className={`method-badge method-${method.toLowerCase()}`}>{method}</span>;
}

function StatusBadge({ active, label }: { active: boolean; label?: string }) {
  return <span className={`status-badge ${active ? 'is-active' : 'is-inactive'}`}><span />{label || (active ? 'Ativo' : 'Inativo')}</span>;
}

function EmptyState({ icon, title, description, action }: { icon: ReactNode; title: string; description: string; action?: ReactNode }) {
  return <div className="empty-state"><div className="empty-icon">{icon}</div><h3>{title}</h3><p>{description}</p>{action}</div>;
}

function LoadingState({ label = 'Carregando...' }: { label?: string }) {
  return <div className="loading-state"><LoaderCircle className="spin" size={20} />{label}</div>;
}

function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return <div className="error-state"><div><strong>Não foi possível carregar os dados.</strong><p>{message}</p></div>{onRetry && <Button variant="secondary" size="sm" onClick={onRetry}><RefreshCw size={14} /> Tentar novamente</Button>}</div>;
}

function ThemeProvider({ theme }: { theme: Theme }) {
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem('hooktrace.theme', theme);
  }, [theme]);
  return null;
}

function AppShell({
  route, user, theme, onToggleTheme, onNavigate, onLogout, endpointsCount, children,
}: {
  route: Route; user: User; theme: Theme; onToggleTheme: () => void; onNavigate: (path: string) => void;
  onLogout: () => void; endpointsCount: number; children: ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const active = route.kind === 'endpoint' ? 'endpoints' : route.kind === 'event' ? 'events' : route.kind;
  const navItems = [
    { id: 'dashboard', label: 'Visão geral', icon: <Home size={17} />, path: '/app/dashboard' },
    { id: 'endpoints', label: 'Endpoints', icon: <Webhook size={17} />, path: '/app/endpoints' },
    { id: 'events', label: 'Eventos', icon: <FileJson size={17} />, path: '/app/events' },
    { id: 'replays', label: 'Histórico de Replay', icon: <History size={17} />, path: '/app/replays' },
  ];
  const nav = (path: string) => { onNavigate(path); setMobileOpen(false); };
  const sidebar = (
    <>
      <div className="sidebar-brand"><button type="button" onClick={() => nav('/app/dashboard')} aria-label="HookTrace - início"><Logo /></button><span className="workspace-tag">Workspace</span></div>
      <div className="sidebar-section-label">PLATAFORMA</div>
      <nav className="sidebar-nav" aria-label="Navegação principal">
        {navItems.map((item) => <button key={item.id} type="button" className={`nav-link ${active === item.id ? 'active' : ''}`} onClick={() => nav(item.path)}>{item.icon}<span>{item.label}</span>{item.id === 'endpoints' && <span className="nav-count">{endpointsCount}</span>}</button>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-help"><div className="help-icon"><CircleHelp size={17} /></div><strong>Precisa de ajuda?</strong><p>Consulte a documentação da API para integrar seus webhooks.</p><a href="https://github.com/devEduLucas/HookTrace_Backend/blob/main/docs/API.md" target="_blank" rel="noreferrer">Ver documentação <ExternalLink size={12} /></a></div>
        <div className="user-card"><div className="avatar">{user.name.slice(0, 1).toUpperCase()}</div><div className="user-meta"><strong>{user.name}</strong><span>{user.email}</span></div><button type="button" className="user-logout" onClick={onLogout} aria-label="Sair"><LogOut size={16} /></button></div>
      </div>
    </>
  );
  return (
    <div className="app-layout">
      <aside className="sidebar">{sidebar}</aside>
      <div className="app-main">
        <header className="app-topbar"><button className="icon-button mobile-menu-button" type="button" onClick={() => setMobileOpen(true)} aria-label="Abrir menu"><Menu size={19} /></button><div className="breadcrumb"><span>Workspace</span><ChevronRight size={14} /><strong>{navItems.find((item) => item.id === active)?.label || (route.kind === 'endpoint' ? 'Endpoint' : 'Evento')}</strong></div><div className="topbar-actions"><span className="api-status"><span />HookTrace API</span><ThemeToggle theme={theme} onToggle={onToggleTheme} /></div></header>
        <main className="main-content">{children}</main>
      </div>
      {mobileOpen && <div className="mobile-sidebar-wrap"><button className="mobile-backdrop" type="button" onClick={() => setMobileOpen(false)} aria-label="Fechar menu" /><aside className="mobile-sidebar"><div className="mobile-sidebar-head"><Logo /><button className="icon-button" type="button" onClick={() => setMobileOpen(false)} aria-label="Fechar"><X size={18} /></button></div>{sidebar}</aside></div>}
    </div>
  );
}

function LandingPage({ theme, onToggleTheme, onNavigate }: { theme: Theme; onToggleTheme: () => void; onNavigate: (path: string) => void }) {
  const [activeTab, setActiveTab] = useState<'payload' | 'headers' | 'query'>('payload');
  return (
    <div className="landing-page">
      <header className="landing-header"><div className="landing-header-inner"><button type="button" onClick={() => onNavigate('/')} aria-label="HookTrace"><Logo /></button><nav className="landing-nav"><a href="#features">Recursos</a><a href="#inspector">Inspector</a><a href="#how-it-works">Como funciona</a><a href="#about">Sobre</a></nav><div className="landing-actions"><ThemeToggle theme={theme} onToggle={onToggleTheme} /><Button variant="ghost" size="sm" onClick={() => onNavigate('/login')}>Entrar</Button><Button size="sm" onClick={() => onNavigate('/register')}>Começar agora <ArrowRight size={14} /></Button></div></div></header>
      <section className="hero-section"><div className="hero-grid"><div className="hero-copy"><h1>Understand <span>every request.</span></h1><p>Capture, inspecione e reproduza webhooks com visibilidade total. Depure integrações sem perder o controle das suas requisições.</p><div className="hero-actions"><Button size="lg" onClick={() => onNavigate('/register')}>Começar gratuitamente <ArrowRight size={16} /></Button><Button size="lg" variant="secondary" onClick={() => onNavigate('/login')}><Terminal size={16} /> Explorar plataforma</Button></div><div className="hero-proof"><div><strong>50</strong><span>Endpoints por conta</span></div><div><strong>90 dias</strong><span>Retenção configurável</span></div><div><strong><ShieldCheck size={17} /> Protegido</strong><span>Dados sensíveis criptografados</span></div></div></div>
        <div className="hero-visual"><div className="visual-topline"><span className="live-dot" /> <span>Fluxo de captura</span><span className="visual-live">AO VIVO</span></div><div className="flow-canvas"><div className="flow-source source-one"><Globe2 size={20} /><span>Payment API</span><small>POST /webhook</small></div><div className="flow-source source-two"><Code2 size={20} /><span>Storefront</span><small>order.created</small></div><div className="flow-source source-three"><Zap size={20} /><span>Automation</span><small>event.triggered</small></div><svg className="flow-lines" viewBox="0 0 560 250" preserveAspectRatio="none" aria-hidden="true"><path d="M160 45 C220 45 210 125 274 125" /><path d="M160 125 L274 125" /><path d="M160 205 C220 205 210 125 274 125" /><path d="M350 125 L430 125" /></svg><div className="flow-hub"><div className="hub-icon"><Webhook size={24} /></div><strong>HookTrace</strong><span>Capture & inspect</span><i /></div><div className="flow-target"><div className="target-icon"><Activity size={19} /></div><strong>Event Store</strong><span>Encrypted payload</span></div><div className="flow-packet packet-a" /><div className="flow-packet packet-b" /></div><div className="visual-footer"><div><span>Último evento</span><strong>payment.succeeded</strong></div><div><span>Resposta</span><strong className="success-text">202 Accepted</strong></div><div><span>Payload</span><strong>2.4 KB</strong></div></div></div>
      </div></section>
      <section className="feature-strip" id="features"><div><span className="feature-icon"><Webhook size={19} /></span><strong>Capture</strong><p>Receba requisições HTTP sem perder o payload original.</p></div><div><span className="feature-icon"><Search size={19} /></span><strong>Inspect</strong><p>Analise headers, query strings e conteúdo em um só lugar.</p></div><div><span className="feature-icon"><RefreshCw size={19} /></span><strong>Replay</strong><p>Reproduza eventos manualmente para depurar integrações.</p></div><div><span className="feature-icon"><ShieldCheck size={19} /></span><strong>Secure</strong><p>Proteja informações sensíveis em repouso e na inspeção.</p></div></section>
      <section className="landing-section inspector-section" id="inspector"><div className="section-heading"><span className="section-kicker">VISIBILIDADE COMPLETA</span><h2>Saiba exatamente o que chegou.</h2><p>Inspecione cada detalhe da requisição com dados organizados e fáceis de entender.</p></div><div className="inspector-card"><div className="inspector-toolbar"><div><span className="live-dot" /><strong>Evento recebido</strong><span className="inspector-id">#985</span></div><MethodBadge method="POST" /></div><div className="inspector-tabs">{(['payload', 'headers', 'query'] as const).map((tab) => <button type="button" key={tab} className={activeTab === tab ? 'selected' : ''} onClick={() => setActiveTab(tab)}>{tab === 'payload' ? 'Payload' : tab === 'headers' ? 'Headers' : 'Query'}</button>)}</div><pre className="inspector-code">{activeTab === 'payload' ? '{\n  "event": "payment.succeeded",\n  "payment": {\n    "id": "pay_01HZX...",\n    "amount": 149.90,\n    "currency": "BRL"\n  }\n}' : activeTab === 'headers' ? 'Content-Type: application/json\nAuthorization: [ENCRYPTED]\nX-Request-Id: req_01HZX...' : 'source=checkout\nreference=order_9281\napi_key=[REDACTED]'}</pre></div></section>
      <section className="landing-section steps-section" id="how-it-works"><div className="section-heading"><span className="section-kicker">SIMPLES POR DESIGN</span><h2>Do primeiro webhook ao diagnóstico.</h2></div><div className="step-grid"><div><span>01</span><Webhook size={22} /><h3>Crie um endpoint</h3><p>Gere uma URL exclusiva para receber webhooks de qualquer serviço.</p></div><div><span>02</span><Activity size={22} /><h3>Inspecione eventos</h3><p>Veja método, headers, query e payload original em tempo real após o recebimento.</p></div><div><span>03</span><RefreshCw size={22} /><h3>Execute um Replay</h3><p>Reenvie a requisição para seu destino e analise a resposta.</p></div></div></section>
      <section className="cta-section" id="about"><div><span className="section-kicker">HOOKTRACE</span><h2>Debugging de webhooks com mais clareza.</h2><p>Tenha um lugar confiável para receber, entender e testar suas integrações.</p></div><Button size="lg" onClick={() => onNavigate('/register')}>Criar minha conta <ArrowRight size={16} /></Button></section>
      <footer className="landing-footer"><Logo /><span>© {new Date().getFullYear()} HookTrace. Understand every request.</span><a href="https://github.com/devEduLucas/HookTrace_Backend/blob/main/docs/API.md" target="_blank" rel="noreferrer">Documentação da API <ExternalLink size={13} /></a></footer>
    </div>
  );
}

function AuthPage({ mode, theme, onToggleTheme, onNavigate, onAuthenticated }: {
  mode: 'login' | 'register' | 'forgot-password' | 'reset-password'; theme: Theme; onToggleTheme: () => void;
  onNavigate: (path: string) => void; onAuthenticated: (user: User) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const title = mode === 'login' ? 'Bem-vindo de volta' : mode === 'register' ? 'Crie sua conta' : mode === 'forgot-password' ? 'Recuperar acesso' : 'Defina uma nova senha';
  const subtitle = mode === 'login' ? 'Entre para acessar seu workspace.' : mode === 'register' ? 'Comece a inspecionar seus webhooks.' : mode === 'forgot-password' ? 'Enviaremos as instruções para seu e-mail.' : 'Use uma senha forte com pelo menos 8 caracteres.';
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(''); setMessage(''); setSubmitting(true);
    try {
      if (mode === 'login') {
        await api.login(email.trim(), password);
        const currentUser = await api.me(); onAuthenticated(currentUser);
      } else if (mode === 'register') {
        if (password.length < 8) throw new Error('A senha precisa ter pelo menos 8 caracteres.');
        if (new TextEncoder().encode(password).length > 72) throw new Error('A senha deve ter no máximo 72 bytes UTF-8.');
        if (password !== confirmPassword) throw new Error('As senhas não coincidem.');
        await api.register(name.trim(), email.trim(), password);
        await api.login(email.trim(), password);
        const currentUser = await api.me(); onAuthenticated(currentUser);
      } else if (mode === 'forgot-password') {
        await api.forgotPassword(email.trim());
        setMessage('Se existir uma conta para esse e-mail, as instruções de recuperação serão enviadas.');
      } else {
        const token = new URLSearchParams(window.location.hash.replace(/^#/, '')).get('token') || '';
        if (!token) throw new Error('O link de recuperação está inválido ou expirou. Solicite um novo link.');
        if (password.length < 8 || new TextEncoder().encode(password).length > 72) throw new Error('A senha deve ter de 8 a 72 bytes UTF-8.');
        if (password !== confirmPassword) throw new Error('As senhas não coincidem.');
        await api.resetPassword(token, password);
        setMessage('Senha atualizada. Entre novamente com sua nova senha.');
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Não foi possível concluir a solicitação.');
    } finally { setSubmitting(false); }
  };
  return (
    <div className="auth-page"><div className="auth-top"><button type="button" onClick={() => onNavigate('/')}><Logo /></button><ThemeToggle theme={theme} onToggle={onToggleTheme} /></div><div className="auth-layout"><div className="auth-aside"><div className="auth-aside-art"><div className="auth-orbit orbit-one" /><div className="auth-orbit orbit-two" /><div className="auth-art-center"><Webhook size={38} /></div><div className="auth-art-node node-one"><Globe2 size={17} /></div><div className="auth-art-node node-two"><Code2 size={17} /></div><div className="auth-art-node node-three"><ShieldCheck size={17} /></div></div><h2>Entenda cada requisição.<br /><span>Sem perder nenhum detalhe.</span></h2><p>Capture, inspecione e reproduza eventos HTTP em um único workspace.</p></div><div className="auth-card"><div className="auth-card-icon"><LockKeyhole size={21} /></div><h1>{title}</h1><p className="auth-subtitle">{subtitle}</p><form onSubmit={submit} className="form-stack">
      {mode === 'register' && <label>Nome completo<input value={name} onChange={(event) => setName(event.target.value)} required minLength={2} autoComplete="name" placeholder="Seu nome" /></label>}
      {(mode === 'login' || mode === 'register' || mode === 'forgot-password') && <label>E-mail<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" placeholder="voce@exemplo.com" /></label>}
      {(mode === 'login' || mode === 'register' || mode === 'reset-password') && <label>Senha<span className="password-field"><input type={visible ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder="Mínimo de 8 caracteres" /><button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}><Eye size={16} /></button></span></label>}
      {(mode === 'register' || mode === 'reset-password') && <label>Confirmar senha<input type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required minLength={8} autoComplete="new-password" placeholder="Digite a senha novamente" /></label>}
      {error && <div className="form-error" role="alert">{error}</div>}{message && <div className="form-success" role="status">{message}</div>}
      <Button size="lg" className="full-width" disabled={submitting}>{submitting ? <LoaderCircle className="spin" size={16} /> : null}{submitting ? 'Processando...' : mode === 'login' ? 'Entrar' : mode === 'register' ? 'Criar conta' : mode === 'forgot-password' ? 'Enviar instruções' : 'Atualizar senha'}</Button>
    </form><div className="auth-links">{mode === 'login' && <><button type="button" onClick={() => onNavigate('/forgot-password')}>Esqueceu a senha?</button><span>Não tem uma conta? <button type="button" onClick={() => onNavigate('/register')}>Cadastre-se</button></span></>}{mode === 'register' && <span>Já tem uma conta? <button type="button" onClick={() => onNavigate('/login')}>Entrar</button></span>}{(mode === 'forgot-password' || mode === 'reset-password') && <button type="button" onClick={() => onNavigate('/login')}>Voltar para o login</button>}{message && mode === 'reset-password' && <Button variant="secondary" onClick={() => onNavigate('/login')}>Ir para login</Button>}</div><div className="auth-security"><ShieldCheck size={14} /> Conexão protegida. Seus dados são privados.</div></div></div></div>
  );
}

function DashboardPage({ data, loading, error, onRetry, onNavigate, onOpenReplay }: {
  data: DashboardResponse | null; loading: boolean; error: string; onRetry: () => void; onNavigate: (path: string) => void; onOpenReplay: (id: number) => void;
}) {
  const totals = data?.totals;
  const maxBar = Math.max(1, ...(data?.eventsByDay.map((item) => item.total) || [1]));
  const bars = data?.eventsByDay.slice(-14) || [];
  return <>
    <PageHeading title="Visão geral" description="Acompanhe a atividade dos seus webhooks e integrações." actions={<Button onClick={() => onNavigate('/app/endpoints')}><Plus size={16} /> Novo endpoint</Button>} />
    {error && <ErrorState message={error} onRetry={onRetry} />}
    {loading && !data ? <LoadingState label="Carregando seu dashboard..." /> : data && <>
      <div className="stats-grid">
        <StatCard title="Endpoints" value={totals?.endpoints ?? 0} icon={<Webhook size={18} />} detail="No seu workspace" onClick={() => onNavigate('/app/endpoints')} />
        <StatCard title="Eventos recebidos" value={totals?.events ?? 0} icon={<Activity size={18} />} detail="Últimos 7 dias" trend="Atividade de captura" />
        <StatCard title="Replays executados" value={totals?.replayAttempts ?? 0} icon={<RefreshCw size={18} />} detail="Últimos 7 dias" />
        <StatCard title="Replays com sucesso" value={totals?.successfulReplays ?? 0} icon={<CheckCircle2 size={18} />} detail={`${totals?.failedReplays ?? 0} falhas no período`} good />
      </div>
      <div className="dashboard-grid"><Card className="chart-panel"><div className="panel-heading"><div><h2>Volume de eventos</h2><p>Eventos recebidos por dia</p></div><span className="period-label">Últimos 7 dias</span></div><div className="bar-chart" role="img" aria-label="Gráfico de eventos por dia">{bars.map((item) => <div className="bar-column" key={item.date}><span className="bar-value">{item.total}</span><div className="bar-track"><div className="bar-fill" style={{ height: `${Math.max(3, (item.total / maxBar) * 100)}%` }} /></div><span className="bar-date">{new Date(`${item.date}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '')}</span></div>)}</div></Card><Card className="quick-panel"><div className="panel-heading"><div><h2>Resumo do período</h2><p>Saúde das execuções</p></div><Activity size={18} className="subtle-icon" /></div><div className="success-ring-wrap"><div className="success-ring" style={{ background: `radial-gradient(closest-side, var(--surface) 83%, transparent 85% 100%), conic-gradient(var(--success) ${totals?.replayAttempts ? (totals.successfulReplays / totals.replayAttempts) * 100 : 0}%, var(--surface-raised) 0)` }}><strong>{totals?.replayAttempts ? Math.round((totals.successfulReplays / totals.replayAttempts) * 100) : 0}%</strong><span>Sucesso</span></div></div><div className="quick-stats"><div><span className="dot dot-success" />Replays bem-sucedidos<strong>{totals?.successfulReplays ?? 0}</strong></div><div><span className="dot dot-error" />Replays com falha<strong>{totals?.failedReplays ?? 0}</strong></div></div></Card></div>
      <Card className="table-panel"><div className="panel-heading"><div><h2>Eventos recentes</h2><p>Últimas requisições recebidas</p></div><Button variant="ghost" size="sm" onClick={() => onNavigate('/app/events')}>Ver todos <ArrowRight size={14} /></Button></div><EventTable events={data.recentEvents || []} onSelect={(id) => onNavigate(`/app/events/${id}`)} /></Card>
      <Card className="table-panel"><div className="panel-heading"><div><h2>Replays recentes</h2><p>Últimas tentativas registradas</p></div><Button variant="ghost" size="sm" onClick={() => onNavigate('/app/replays')}>Ver histórico <ArrowRight size={14} /></Button></div>{(data.recentReplays || []).length ? <div className="recent-replays">{data.recentReplays.map((replay) => <button type="button" className="replay-row" key={replay.id} onClick={() => onOpenReplay(replay.id)}><span className={`replay-icon ${replay.successful ? 'success' : 'failed'}`}>{replay.successful ? <Check size={16} /> : <X size={16} />}</span><span className="replay-main"><strong>Replay {shortId(replay.id)}</strong><small>Evento {shortId(replay.eventId)} · {formatDate(replay.attemptedAt)}</small></span><span className={replay.successful ? 'success-text' : 'danger-text'}>{replay.responseStatus ? `HTTP ${replay.responseStatus}` : replay.errorCode || 'Falha'}</span><span className="duration-label">{replay.durationMs} ms</span><ChevronRight size={15} /></button>)}</div> : <EmptyState icon={<History size={22} />} title="Nenhum Replay ainda" description="Execute um Replay a partir de um evento para ver o resultado aqui." />}</Card>
    </>}
  </>;
}

function StatCard({ title, value, icon, detail, trend, good, onClick }: { title: string; value: number; icon: ReactNode; detail: string; trend?: string; good?: boolean; onClick?: () => void }) {
  return <button type="button" className={`stat-card ${onClick ? 'clickable' : ''}`} onClick={onClick}><div className="stat-top"><span>{title}</span><span className="stat-icon">{icon}</span></div><strong>{value.toLocaleString('pt-BR')}</strong><div className="stat-detail">{good && <CheckCircle2 size={13} />}{detail}</div>{trend && <span className="stat-trend"><ArrowUpRight size={13} />{trend}</span>}</button>;
}

function EventTable({ events, onSelect }: { events: EventSummary[]; onSelect: (id: number) => void }) {
  if (!events.length) return <EmptyState icon={<Activity size={22} />} title="Nenhum evento recebido" description="Crie um endpoint e envie sua primeira requisição para começar." />;
  return <div className="table-scroll"><table className="data-table"><thead><tr><th>Evento</th><th>Endpoint</th><th>Método</th><th>Payload</th><th>Recebido em</th><th /></tr></thead><tbody>{events.map((event) => <tr key={event.id} onClick={() => onSelect(event.id)} tabIndex={0} onKeyDown={(key) => { if (key.key === 'Enter') onSelect(event.id); }}><td><strong>{shortId(event.id)}</strong><small>{event.contentType || 'Tipo desconhecido'}</small></td><td>{event.endpointName || shortId(event.endpointId)}</td><td><MethodBadge method={event.httpMethod} /></td><td>{formatBytes(event.contentLength)}</td><td>{formatDate(event.receivedAt)}</td><td><ChevronRight size={16} /></td></tr>)}</tbody></table></div>;
}

function EndpointsPage({ endpoints, loading, error, onRetry, onCreate, onOpen }: {
  endpoints: Endpoint[]; loading: boolean; error: string; onRetry: () => void; onCreate: () => void; onOpen: (id: number) => void;
}) {
  return <><PageHeading title="Endpoints" description="Gerencie os pontos de captura das suas integrações." actions={<Button onClick={onCreate}><Plus size={16} /> Criar endpoint</Button>} />{error && <ErrorState message={error} onRetry={onRetry} />}{loading ? <LoadingState /> : endpoints.length ? <div className="endpoint-grid">{endpoints.map((endpoint) => <button type="button" className="endpoint-card" key={endpoint.id} onClick={() => onOpen(endpoint.id)}><div className="endpoint-card-head"><span className="endpoint-icon"><Webhook size={20} /></span><StatusBadge active={endpoint.active} /><MoreHorizontal size={18} className="subtle-icon" /></div><h3>{endpoint.name}</h3><p>{endpoint.description || 'Sem descrição'}</p><div className="endpoint-address"><Globe2 size={13} /><span>{endpoint.destinationUrl || 'Destino não configurado'}</span></div><div className="endpoint-card-foot"><span>Criado em {formatDate(endpoint.createdAt, false)}</span><ChevronRight size={15} /></div></button>)}</div> : <Card><EmptyState icon={<Webhook size={22} />} title="Nenhum endpoint criado" description="Crie seu primeiro endpoint para gerar uma URL e começar a receber webhooks." action={<Button onClick={onCreate}><Plus size={15} /> Criar endpoint</Button>} /></Card>}</>;
}

function EndpointDetailsPage({ endpoint, loading, error, onRetry, onSave, onDelete, onRotate, onSetDestination, onClearDestination, captureUrl, onCopy }: {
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
  return <><div className="back-line"><a href="/app/endpoints" onClick={(event) => { event.preventDefault(); history.pushState({}, '', '/app/endpoints'); window.dispatchEvent(new PopStateEvent('popstate')); }}><ChevronLeft size={15} /> Endpoints</a><span>/</span><span>{endpoint.name}</span></div><PageHeading title={endpoint.name} description={endpoint.description || 'Configuração do endpoint de captura.'} actions={<StatusBadge active={endpoint.active} />} />{error && <ErrorState message={error} onRetry={onRetry} />}<div className="detail-grid"><div className="detail-main"><Card><div className="panel-heading"><div><h2>Configurações</h2><p>Informações básicas do endpoint.</p></div><Settings2 size={18} className="subtle-icon" /></div><form className="form-stack" onSubmit={save}><label>Nome do endpoint<input value={name} onChange={(event) => setName(event.target.value)} required maxLength={100} /></label><label>Descrição<textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={3} maxLength={500} /></label><label className="switch-row"><span><strong>Endpoint ativo</strong><small>Quando desativado, novas requisições não serão capturadas.</small></span><input type="checkbox" checked={active} onChange={(event) => setActive(event.target.checked)} /></label><div className="form-actions"><Button type="submit" disabled={saving || !name.trim()}>{saving ? <LoaderCircle size={15} className="spin" /> : null} Salvar alterações</Button><Button type="button" variant="danger" onClick={() => { if (window.confirm('Excluir este endpoint e os eventos associados?')) void onDelete(); }}><Trash2 size={15} /> Excluir</Button></div></form></Card><Card><div className="panel-heading"><div><h2>URL de captura</h2><p>Use esta URL no serviço que enviará os webhooks.</p></div><KeyRound size={18} className="subtle-icon" /></div>{captureUrl ? <div className="one-time-token"><div><strong>Nova URL gerada</strong><p>Copie agora. O token não poderá ser consultado novamente.</p></div><code>{captureUrl}</code><Button onClick={() => onCopy(captureUrl)}><Copy size={15} /> Copiar URL</Button></div> : <div className="capture-info"><div><span className="capture-url-placeholder">{API_BASE_URL}/ingest/••••••••••••</span><small>Por segurança, a URL completa não é exibida após a criação.</small></div><Button variant="secondary" onClick={() => { if (window.confirm('Gerar uma nova URL? A URL anterior será invalidada imediatamente.')) void onRotate(); }}><RefreshCw size={15} /> Rotacionar token</Button></div>}</Card></div><div className="detail-side"><Card><div className="panel-heading"><div><h2>Destino de Replay</h2><p>URL para receber reenvios deste endpoint.</p></div><Send size={17} className="subtle-icon" /></div><form className="form-stack" onSubmit={saveDestination}><label>URL de destino<input type="url" value={destination} onChange={(event) => setDestination(event.target.value)} placeholder="https://api.exemplo.com/webhook" /></label><Button type="submit" className="full-width" disabled={saving || !destination.trim()}>Salvar destino</Button>{endpoint.destinationUrl && <Button type="button" variant="ghost" className="full-width" onClick={() => { if (window.confirm('Remover o destino padrão deste endpoint?')) { setDestination(''); void onClearDestination(); } }}>Remover destino</Button>}</form></Card><Card><h2>Detalhes</h2><div className="meta-list"><div><span>ID</span><strong>{endpoint.id}</strong></div><div><span>Criado em</span><strong>{formatDate(endpoint.createdAt)}</strong></div><div><span>Atualizado em</span><strong>{formatDate(endpoint.updatedAt)}</strong></div><div><span>Status</span><StatusBadge active={endpoint.active} /></div></div></Card></div></div></>;
}

function EventsPage({ page, endpoints, filters, loading, error, onFiltersChange, onSelect, onPageChange, onRetry }: {
  page: EventPage | null; endpoints: Endpoint[]; filters: EventFilters; loading: boolean; error: string;
  onFiltersChange: (filters: EventFilters) => void; onSelect: (id: number) => void; onPageChange: (page: number) => void; onRetry: () => void;
}) {
  return <>
    <PageHeading title="Eventos" description="Histórico de todas as requisições recebidas pelos seus endpoints." actions={<span className="result-count">{page?.totalElements ?? 0} eventos</span>} />
    <Card className="filters-panel">
      <div className="filter-label"><Filter size={15} /> Filtros</div>
      <div className="filters-row">
        <label>Endpoint<select value={filters.endpointId} onChange={(event) => onFiltersChange({ ...filters, endpointId: event.target.value, page: 0 })}><option value="all">Todos os endpoints</option>{endpoints.map((endpoint) => <option value={endpoint.id} key={endpoint.id}>{endpoint.name}</option>)}</select></label>
        <label>Método HTTP<select value={filters.httpMethod} onChange={(event) => onFiltersChange({ ...filters, httpMethod: event.target.value, page: 0 })}><option value="">Todos os métodos</option>{['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((method) => <option key={method}>{method}</option>)}</select></label>
        <label>De<input type="datetime-local" value={filters.from} onChange={(event) => onFiltersChange({ ...filters, from: event.target.value, page: 0 })} /></label>
        <label>Até<input type="datetime-local" min={filters.from || undefined} value={filters.to} onChange={(event) => onFiltersChange({ ...filters, to: event.target.value, page: 0 })} /></label>
        <Button variant="secondary" size="md" onClick={() => onFiltersChange({ endpointId: 'all', httpMethod: '', from: '', to: '', page: 0 })}>Limpar</Button>
      </div>
      {(filters.from || filters.to) && !(filters.from && filters.to) && <p className="form-hint filter-hint">Selecione as duas datas para aplicar o período.</p>}
    </Card>
    {error && <ErrorState message={error} onRetry={onRetry} />}
    {loading && !page ? <LoadingState /> : <Card className="table-panel"><EventTable events={page?.content || []} onSelect={onSelect} />{page && page.totalPages > 1 && <div className="pagination"><span>Página {page.page + 1} de {page.totalPages}</span><div><Button size="sm" variant="secondary" disabled={page.page <= 0} onClick={() => onPageChange(page.page - 1)}><ChevronLeft size={15} /> Anterior</Button><Button size="sm" variant="secondary" disabled={!page.hasNext} onClick={() => onPageChange(page.page + 1)}>Próxima <ChevronRight size={15} /></Button></div></div>}</Card>}
  </>;
}

function EventDetailsPage({ event, replays, loading, error, onRetry, onReplay, onDelete, onOpenReplay }: {
  event: EventDetail | null; replays: ReplaySummary[]; loading: boolean; error: string; onRetry: () => void; onReplay: () => void; onDelete: () => void; onOpenReplay: (id: number) => void;
}) {
  const [tab, setTab] = useState<'payload' | 'headers' | 'query'>('payload');
  if (loading && !event) return <LoadingState />;
  if (error && !event) return <ErrorState message={error} onRetry={onRetry} />;
  if (!event) return <EmptyState icon={<FileJson size={22} />} title="Evento não encontrado" description="O evento foi removido ou não pertence à sua conta." />;
  const payload = decodePayload(event.payloadBase64, event.contentType);
  return <><div className="back-line"><a href="/app/events" onClick={(e) => { e.preventDefault(); history.pushState({}, '', '/app/events'); window.dispatchEvent(new PopStateEvent('popstate')); }}><ChevronLeft size={15} /> Eventos</a><span>/</span><span>{shortId(event.id)}</span></div><PageHeading title={`Evento ${shortId(event.id)}`} description={`Recebido em ${formatDate(event.receivedAt)} · Endpoint ${shortId(event.endpointId)}`} actions={<><Button variant="secondary" onClick={() => { if (window.confirm('Excluir este evento e seu histórico de Replay?')) onDelete(); }}><Trash2 size={15} /> Excluir</Button><Button onClick={onReplay}><RefreshCw size={15} /> Executar Replay</Button></>} /><div className="event-meta-grid"><div><span>Método</span><MethodBadge method={event.httpMethod} /></div><div><span>Content-Type</span><strong>{event.contentType || 'Não informado'}</strong></div><div><span>Tamanho</span><strong>{formatBytes(event.contentLength)}</strong></div><div><span>Recebido</span><strong>{formatDate(event.receivedAt)}</strong></div></div><Card className="inspector-panel"><div className="panel-heading"><div><h2>Inspector</h2><p>Conteúdo original da requisição.</p></div><span className="encrypted-label"><LockKeyhole size={13} /> Dados sensíveis protegidos</span></div><div className="inspector-tabs">{(['payload', 'headers', 'query'] as const).map((item) => <button type="button" key={item} className={tab === item ? 'selected' : ''} onClick={() => setTab(item)}>{item === 'payload' ? 'Payload' : item === 'headers' ? 'Headers' : 'Query string'}</button>)}</div>{tab === 'payload' ? <pre className="code-block">{payload}</pre> : tab === 'headers' ? <div className="inspector-kv">{Object.entries(event.headers || {}).map(([key, values]) => <div key={key}><strong>{key}</strong><code>{values.join(', ')}</code></div>)}</div> : <pre className="code-block query-block">{event.rawQueryString || 'Nenhum parâmetro recebido.'}</pre>}</Card><Card className="table-panel"><div className="panel-heading"><div><h2>Histórico de Replay</h2><p>Tentativas associadas a este evento.</p></div><span className="result-count">{replays.length} tentativas</span></div>{replays.length ? <div className="recent-replays">{replays.map((replay) => <button type="button" className="replay-row" key={replay.id} onClick={() => onOpenReplay(replay.id)}><span className={`replay-icon ${replay.successful ? 'success' : 'failed'}`}>{replay.successful ? <Check size={16} /> : <X size={16} />}</span><span className="replay-main"><strong>Replay {shortId(replay.id)}</strong><small>{formatDate(replay.attemptedAt)}</small></span><span className={replay.successful ? 'success-text' : 'danger-text'}>{replay.responseStatus ? `HTTP ${replay.responseStatus}` : replay.errorCode || 'Falha'}</span><span className="duration-label">{replay.durationMs} ms</span><ChevronRight size={15} /></button>)}</div> : <EmptyState icon={<History size={22} />} title="Sem tentativas de Replay" description="Execute um Replay para testar este evento em um destino." action={<Button onClick={onReplay}><RefreshCw size={15} /> Executar Replay</Button>} />}</Card></>;
}

function ReplaysPage({ data, loading, error, onRetry, onOpenReplay, onOpenEvent }: {
  data: DashboardResponse | null; loading: boolean; error: string; onRetry: () => void; onOpenReplay: (id: number) => void; onOpenEvent: (id: number) => void;
}) {
  const replays = data?.recentReplays || [];
  return <><PageHeading title="Histórico de Replay" description="Consulte o resultado das últimas tentativas de reenvio." />{error && <ErrorState message={error} onRetry={onRetry} />}{loading && !data ? <LoadingState /> : <Card className="table-panel">{replays.length ? <div className="recent-replays">{replays.map((replay) => <div className="replay-history-row" key={replay.id}><span className={`replay-icon ${replay.successful ? 'success' : 'failed'}`}>{replay.successful ? <Check size={16} /> : <X size={16} />}</span><button type="button" className="replay-main replay-open" onClick={() => onOpenReplay(replay.id)}><strong>Replay {shortId(replay.id)}</strong><small>Evento {shortId(replay.eventId)} · {formatDate(replay.attemptedAt)}</small></button><button type="button" className="link-button" onClick={() => onOpenEvent(replay.eventId)}>Ver evento</button><span className={replay.successful ? 'success-text' : 'danger-text'}>{replay.responseStatus ? `HTTP ${replay.responseStatus}` : replay.errorCode || 'Falha'}</span><span className="duration-label">{replay.durationMs} ms</span></div>)}</div> : <EmptyState icon={<History size={22} />} title="Nenhum Replay encontrado" description="O dashboard mostra até as 10 tentativas mais recentes. Execute um Replay a partir de um evento para começar." action={<Button variant="secondary" onClick={() => onOpenEvent(0)}>Ver eventos</Button>} />}</Card>}</>;
}

function ReplayModal({ eventId, loading, onClose, onSubmit }: { eventId: number | null; loading: boolean; onClose: () => void; onSubmit: (destination: string) => void }) {
  const [destination, setDestination] = useState('');
  useEffect(() => { setDestination(''); }, [eventId]);
  if (eventId === null) return null;
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="replay-title"><div className="modal-head"><div><h2 id="replay-title">Executar Replay</h2><p>Evento {shortId(eventId)} · chamada síncrona</p></div><button type="button" className="icon-button" onClick={onClose} aria-label="Fechar"><X size={18} /></button></div><form className="form-stack" onSubmit={(event) => { event.preventDefault(); onSubmit(destination.trim()); }}><label>Destino alternativo <span className="optional-label">Opcional</span><input type="url" value={destination} onChange={(event) => setDestination(event.target.value)} placeholder="Usar destino configurado no endpoint" /></label><p className="form-hint">Deixe em branco para usar o destino padrão do endpoint. URLs locais e privadas são bloqueadas pela API.</p><div className="modal-actions"><Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button><Button type="submit" disabled={loading}>{loading ? <LoaderCircle size={15} className="spin" /> : <RefreshCw size={15} />} Enviar Replay</Button></div></form></div></div>;
}

function ReplayResultModal({ replay, loading, onClose }: { replay: ReplayAttempt | null; loading: boolean; onClose: () => void }) {
  if (!replay && !loading) return null;
  const responseBody = replay?.responseBodyBase64 ? decodePayload(replay.responseBodyBase64, 'text/plain') : '';
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><div className="modal-card replay-result" role="dialog" aria-modal="true" aria-labelledby="replay-result-title"><div className="modal-head"><div><h2 id="replay-result-title">Resultado do Replay</h2><p>{replay ? `Tentativa ${shortId(replay.id)}` : 'Carregando tentativa...'}</p></div><button type="button" className="icon-button" onClick={onClose} aria-label="Fechar"><X size={18} /></button></div>{loading && !replay ? <LoadingState /> : replay && <><div className={`replay-result-banner ${replay.successful ? 'success' : 'failed'}`}><span>{replay.successful ? <CheckCircle2 size={22} /> : <X size={22} />}</span><div><strong>{replay.successful ? 'Replay concluído' : 'Replay sem sucesso'}</strong><p>{replay.responseStatus ? `Destino respondeu HTTP ${replay.responseStatus}.` : replay.errorMessage || replay.errorCode || 'Não foi possível alcançar o destino.'}</p></div></div><div className="event-meta-grid compact"><div><span>Status HTTP</span><strong>{replay.responseStatus ?? '—'}</strong></div><div><span>Duração</span><strong>{replay.durationMs} ms</strong></div><div><span>Response size</span><strong>{formatBytes(replay.responseBodyLength)}</strong></div><div><span>Horário</span><strong>{formatDate(replay.attemptedAt)}</strong></div></div><div className="result-destination"><span>Destino</span><code>{replay.destinationUrl}</code></div>{responseBody && <><h3 className="modal-subheading">Corpo da resposta {replay.responseBodyTruncated && <span>· truncado</span>}</h3><pre className="code-block result-code">{responseBody}</pre></>}<div className="modal-actions"><Button variant="secondary" onClick={onClose}>Fechar</Button></div></>}</div></div>;
}

function CreateEndpointModal({ open, loading, created, onClose, onCreate, onCopy }: {
  open: boolean; loading: boolean; created: CreatedEndpoint | null; onClose: () => void; onCreate: (name: string, description: string) => void; onCopy: (value: string) => void;
}) {
  const [name, setName] = useState(''); const [description, setDescription] = useState('');
  useEffect(() => { if (open) { setName(''); setDescription(''); } }, [open]);
  if (!open) return null;
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="create-endpoint-title"><div className="modal-head"><div><h2 id="create-endpoint-title">{created ? 'Endpoint criado' : 'Novo endpoint'}</h2><p>{created ? 'Copie a URL de captura antes de fechar.' : 'Configure um novo ponto de captura.'}</p></div><button type="button" className="icon-button" onClick={onClose} aria-label="Fechar"><X size={18} /></button></div>{created ? <div className="created-endpoint"><div className="success-callout"><CheckCircle2 size={19} /><strong>Seu endpoint está pronto.</strong></div><label>URL de captura</label><code>{created.captureUrl}</code><p>Essa URL contém um token secreto e só será exibida agora.</p><Button className="full-width" onClick={() => onCopy(created.captureUrl)}><Copy size={15} /> Copiar URL</Button></div> : <form className="form-stack" onSubmit={(event) => { event.preventDefault(); onCreate(name.trim(), description.trim()); }}><label>Nome<input required value={name} onChange={(event) => setName(event.target.value)} maxLength={100} placeholder="Ex.: Pagamentos" /></label><label>Descrição<textarea rows={3} value={description} onChange={(event) => setDescription(event.target.value)} maxLength={500} placeholder="Descreva de onde virão os webhooks" /></label><div className="modal-actions"><Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button><Button type="submit" disabled={loading || !name.trim()}>{loading ? <LoaderCircle size={15} className="spin" /> : <Plus size={15} />} Criar endpoint</Button></div></form>}</div></div>;
}

function App() {
  const [pathname, setPathname] = useState(window.location.pathname);
  const [theme, setTheme] = useState<Theme>(() => localStorage.getItem('hooktrace.theme') === 'light' ? 'light' : 'dark');
  const [user, setUser] = useState<User | null>(null);
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [endpoints, setEndpoints] = useState<Endpoint[]>([]);
  const [endpoint, setEndpoint] = useState<Endpoint | null>(null);
  const [eventsPage, setEventsPage] = useState<EventPage | null>(null);
  const [event, setEvent] = useState<EventDetail | null>(null);
  const [eventReplays, setEventReplays] = useState<ReplaySummary[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [filters, setFilters] = useState<EventFilters>({ endpointId: 'all', httpMethod: '', from: '', to: '', page: 0 });
  const [createOpen, setCreateOpen] = useState(false);
  const [createBusy, setCreateBusy] = useState(false);
  const [createdEndpoint, setCreatedEndpoint] = useState<CreatedEndpoint | null>(null);
  const [captureUrl, setCaptureUrl] = useState('');
  const [replayEventId, setReplayEventId] = useState<number | null>(null);
  const [replayBusy, setReplayBusy] = useState(false);
  const [selectedReplay, setSelectedReplay] = useState<ReplayAttempt | null>(null);
  const [replayDetailsBusy, setReplayDetailsBusy] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const route = useMemo(() => routeFromPath(pathname), [pathname]);
  const isProtected = ['dashboard', 'endpoints', 'endpoint', 'events', 'event', 'replays'].includes(route.kind);

  const navigate = useCallback((path: string) => {
    if (window.location.pathname !== path) window.history.pushState({}, '', path);
    setPathname(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  const notify = useCallback((title: string, message: string, kind: Toast['kind'] = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((current) => [...current, { id, title, message, kind }]);
    window.setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 4500);
  }, []);
  const retry = useCallback(() => setReloadKey((value) => value + 1), []);
  const copy = useCallback(async (value: string) => {
    try { await navigator.clipboard.writeText(value); notify('Copiado', 'Conteúdo copiado para a área de transferência.', 'success'); }
    catch { notify('Não foi possível copiar', 'Selecione o conteúdo e copie manualmente.', 'error'); }
  }, [notify]);
  const toggleTheme = () => setTheme((current) => current === 'dark' ? 'light' : 'dark');

  useEffect(() => {
    const syncPath = () => setPathname(window.location.pathname);
    const expired = () => { setUser(null); navigate('/login'); notify('Sessão expirada', 'Entre novamente para continuar.', 'info'); };
    window.addEventListener('popstate', syncPath);
    window.addEventListener('hooktrace:session-expired', expired);
    return () => { window.removeEventListener('popstate', syncPath); window.removeEventListener('hooktrace:session-expired', expired); };
  }, [navigate, notify]);

  useEffect(() => {
    if (!isProtected) { setBusy(false); setError(''); return; }
    if (!hasSession()) { setUser(null); navigate('/login'); return; }
    let active = true;
    setBusy(true); setError('');
    const load = async () => {
      try {
        let currentUser = user;
        if (!currentUser) { currentUser = await api.me(); if (active) setUser(currentUser); }
        if (!active) return;
        if (route.kind === 'dashboard' || route.kind === 'replays') {
          const result = await api.dashboard(); if (active) setDashboard(result);
        } else if (route.kind === 'endpoints') {
          const result = await api.endpoints(); if (active) setEndpoints(result);
        } else if (route.kind === 'endpoint') {
          const [detail, all] = await Promise.all([api.endpoint(route.id), api.endpoints()]);
          if (active) { setEndpoint(detail); setEndpoints(all); }
        } else if (route.kind === 'events') {
          const [page, all] = await Promise.all([api.events({ page: filters.page, size: 25, endpointId: filters.endpointId === 'all' ? 'all' : Number(filters.endpointId), httpMethod: filters.httpMethod, from: filters.from && filters.to ? new Date(filters.from).toISOString() : undefined, to: filters.from && filters.to ? new Date(filters.to).toISOString() : undefined }), api.endpoints()]);
          if (active) { setEventsPage(page); setEndpoints(all); }
        } else if (route.kind === 'event') {
          const [detail, attempts, all] = await Promise.all([api.event(route.id), api.eventReplays(route.id), api.endpoints()]);
          if (active) { setEvent(detail); setEventReplays(attempts.content || []); setEndpoints(all); }
        }
      } catch (reason) {
        if (active) setError(reason instanceof Error ? reason.message : 'Erro inesperado ao carregar os dados.');
      } finally { if (active) setBusy(false); }
    };
    void load();
    return () => { active = false; };
  }, [pathname, reloadKey, filters.endpointId, filters.httpMethod, filters.from, filters.to, filters.page, isProtected, navigate, route, user]);

  const finishAuth = (currentUser: User) => { setUser(currentUser); notify('Bem-vindo ao HookTrace', 'Seu workspace está pronto.', 'success'); navigate('/app/dashboard'); };
  const logout = async () => { try { await api.logout(); } catch { clearSession(); } setUser(null); setDashboard(null); navigate('/login'); notify('Você saiu', 'Sua sessão foi encerrada.', 'success'); };
  const createEndpoint = async (name: string, description: string) => {
    setCreateBusy(true);
    try { const created = await api.createEndpoint(name, description); setCreatedEndpoint(created); setCaptureUrl(created.captureUrl); notify('Endpoint criado', 'Copie a URL de captura para configurar seu serviço.', 'success'); }
    catch (reason) { notify('Não foi possível criar', reason instanceof Error ? reason.message : 'Tente novamente.', 'error'); }
    finally { setCreateBusy(false); }
  };
  const closeCreate = () => { setCreateOpen(false); setCreatedEndpoint(null); if (createdEndpoint) { setCaptureUrl(''); navigate(`/app/endpoints/${createdEndpoint.id}`); retry(); } };
  const openReplayDetails = async (id: number) => {
    setReplayDetailsBusy(true); setSelectedReplay(null);
    try { const result = await api.replay(id); setSelectedReplay(result); }
    catch (reason) { notify('Falha ao abrir Replay', reason instanceof Error ? reason.message : 'Tente novamente.', 'error'); }
    finally { setReplayDetailsBusy(false); }
  };
  const executeReplay = async (destination: string) => {
    if (replayEventId === null) return;
    setReplayBusy(true);
    try { const result = await api.replayEvent(replayEventId, destination || undefined); setSelectedReplay(result); setReplayEventId(null); notify(result.successful ? 'Replay concluído' : 'Replay registrado com falha', result.successful ? `Destino respondeu HTTP ${result.responseStatus}.` : result.errorMessage || result.errorCode || 'Verifique o destino.', result.successful ? 'success' : 'error'); retry(); }
    catch (reason) { notify('Não foi possível executar o Replay', reason instanceof Error ? reason.message : 'Tente novamente.', 'error'); }
    finally { setReplayBusy(false); }
  };

  const renderContent = () => {
    if (route.kind === 'landing') return <LandingPage theme={theme} onToggleTheme={toggleTheme} onNavigate={navigate} />;
    if (route.kind === 'auth') return <AuthPage mode={route.mode} theme={theme} onToggleTheme={toggleTheme} onNavigate={navigate} onAuthenticated={finishAuth} />;
    if (route.kind === 'not-found') return <div className="not-found"><Logo /><h1>Página não encontrada</h1><p>O endereço informado não existe.</p><Button onClick={() => navigate('/')}>Voltar ao início</Button></div>;
    if (!user) return <div className="auth-loading"><LoadingState label="Validando sua sessão..." /></div>;
    return <AppShell route={route} user={user} theme={theme} onToggleTheme={toggleTheme} onNavigate={navigate} onLogout={() => void logout()} endpointsCount={dashboard?.totals.endpoints ?? endpoints.length}>
      {route.kind === 'dashboard' && <DashboardPage data={dashboard} loading={busy} error={error} onRetry={retry} onNavigate={navigate} onOpenReplay={(id) => void openReplayDetails(id)} />}
      {route.kind === 'endpoints' && <EndpointsPage endpoints={endpoints} loading={busy} error={error} onRetry={retry} onCreate={() => setCreateOpen(true)} onOpen={(id) => { setCaptureUrl(''); navigate(`/app/endpoints/${id}`); }} />}
      {route.kind === 'endpoint' && <EndpointDetailsPage endpoint={endpoint} loading={busy} error={error} onRetry={retry} captureUrl={captureUrl} onCopy={(value) => void copy(value)} onSave={async (values) => { const updated = await api.updateEndpoint(route.id, values); setEndpoint(updated); setEndpoints((current) => current.map((item) => item.id === route.id ? updated : item)); notify('Endpoint atualizado', 'As configurações foram salvas.', 'success'); }} onDelete={async () => { try { await api.deleteEndpoint(route.id); notify('Endpoint excluído', 'Os eventos associados também foram removidos.', 'success'); setEndpoint(null); navigate('/app/endpoints'); retry(); } catch (reason) { notify('Não foi possível excluir', reason instanceof Error ? reason.message : 'Tente novamente.', 'error'); } }} onRotate={async () => { const rotated = await api.rotateEndpointToken(route.id); setCaptureUrl(rotated.captureUrl); notify('Token rotacionado', 'A URL anterior foi invalidada.', 'success'); }} onSetDestination={async (url) => { const updated = await api.setDestination(route.id, url); setEndpoint(updated); notify('Destino salvo', 'O endpoint usará esse destino no Replay.', 'success'); }} onClearDestination={async () => { const updated = await api.clearDestination(route.id); setEndpoint(updated); notify('Destino removido', 'Não há mais destino padrão configurado.', 'success'); }} />}
      {route.kind === 'events' && <EventsPage page={eventsPage} endpoints={endpoints} filters={filters} loading={busy} error={error} onRetry={retry} onFiltersChange={setFilters} onPageChange={(page) => setFilters((current) => ({ ...current, page }))} onSelect={(id) => navigate(`/app/events/${id}`)} />}
      {route.kind === 'event' && <EventDetailsPage event={event} replays={eventReplays} loading={busy} error={error} onRetry={retry} onReplay={() => setReplayEventId(route.id)} onDelete={async () => { try { await api.deleteEvent(route.id); notify('Evento excluído', 'O evento e as tentativas associadas foram removidos.', 'success'); navigate('/app/events'); retry(); } catch (reason) { notify('Não foi possível excluir', reason instanceof Error ? reason.message : 'Tente novamente.', 'error'); } }} onOpenReplay={(id) => void openReplayDetails(id)} />}
      {route.kind === 'replays' && <ReplaysPage data={dashboard} loading={busy} error={error} onRetry={retry} onOpenReplay={(id) => void openReplayDetails(id)} onOpenEvent={(id) => id ? navigate(`/app/events/${id}`) : navigate('/app/events')} />}
    </AppShell>;
  };

  return <><ThemeProvider theme={theme} />{renderContent()}<CreateEndpointModal open={createOpen} loading={createBusy} created={createdEndpoint} onCreate={(name, description) => void createEndpoint(name, description)} onClose={closeCreate} onCopy={(value) => void copy(value)} /><ReplayModal eventId={replayEventId} loading={replayBusy} onClose={() => setReplayEventId(null)} onSubmit={(destination) => void executeReplay(destination)} /><ReplayResultModal replay={selectedReplay} loading={replayDetailsBusy} onClose={() => { setSelectedReplay(null); setReplayDetailsBusy(false); }} /><div className="toast-viewport" aria-live="polite">{toasts.map((toast) => <div className={`toast toast-${toast.kind}`} key={toast.id}><span>{toast.kind === 'success' ? <CheckCircle2 size={17} /> : toast.kind === 'error' ? <X size={17} /> : <Bell size={17} />}</span><div><strong>{toast.title}</strong><p>{toast.message}</p></div><button type="button" onClick={() => setToasts((current) => current.filter((item) => item.id !== toast.id))} aria-label="Dispensar"><X size={15} /></button></div>)}</div></>;
}

export default App;
