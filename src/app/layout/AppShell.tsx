import { useState, type ReactNode } from 'react';
import {
  ChevronRight, CircleHelp, Compass, FileJson, History, Home,
  LogOut, Menu, Webhook, X,
} from 'lucide-react';
import type { User } from '../../api';
import { Logo, ThemeToggle, type Theme } from '../../ui';
import type { Route } from '../routing/routes';

export function AppShell({
  route, user, theme, onToggleTheme, onNavigate, onLogout, onStartGuide, guideLoading, endpointsCount, children,
}: {
  route: Route; user: User; theme: Theme; onToggleTheme: () => void; onNavigate: (path: string) => void;
  onLogout: () => void; onStartGuide: () => void; guideLoading: boolean; endpointsCount: number; children: ReactNode;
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
        <div className="sidebar-help" data-tour="help-card">
          <div className="help-icon"><CircleHelp size={17} /></div>
          <strong>Precisa de ajuda?</strong>
          <p>Aprenda a configurar endpoints, acompanhar eventos e testar Replays com um guia passo a passo.</p>
          <button type="button" className="sidebar-help-action" onClick={onStartGuide} disabled={guideLoading}>
            <Compass size={13} /> {guideLoading ? 'Preparando guia…' : 'Iniciar guia interativo'}
          </button>
        </div>
        <div className="user-card"><div className="avatar">{user.name.slice(0, 1).toUpperCase()}</div><div className="user-meta"><strong>{user.name}</strong><span>{user.email}</span></div><button type="button" className="user-logout" onClick={onLogout} aria-label="Sair"><LogOut size={16} /></button></div>
      </div>
    </>
  );
  return (
    <div className="app-layout">
      <aside className="sidebar">{sidebar}</aside>
      <div className="app-main">
        <header className="app-topbar" data-tour="workspace-navigation"><button className="icon-button mobile-menu-button" type="button" onClick={() => setMobileOpen(true)} aria-label="Abrir menu"><Menu size={19} /></button><div className="breadcrumb"><span>Workspace</span><ChevronRight size={14} /><strong>{navItems.find((item) => item.id === active)?.label || (route.kind === 'endpoint' ? 'Endpoint' : 'Evento')}</strong></div><div className="topbar-actions"><ThemeToggle theme={theme} onToggle={onToggleTheme} /></div></header>
        <main className="main-content">{children}</main>
      </div>
      {mobileOpen && <div className="mobile-sidebar-wrap"><button className="mobile-backdrop" type="button" onClick={() => setMobileOpen(false)} aria-label="Fechar menu" /><aside className="mobile-sidebar"><div className="mobile-sidebar-head"><Logo /><button className="icon-button" type="button" onClick={() => setMobileOpen(false)} aria-label="Fechar"><X size={18} /></button></div>{sidebar}</aside></div>}
    </div>
  );
}
