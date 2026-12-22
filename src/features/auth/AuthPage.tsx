import type { MouseEvent } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Logo, ThemeToggle } from '../../ui';
import { AuthShowcase } from './components/AuthShowcase';
import { AuthTabs } from './components/AuthTabs';
import { LoginForm } from './components/LoginForm';
import { RegisterForm } from './components/RegisterForm';
import { COPY } from './data/content';
import type { AuthPageProps } from './types';
import './auth.css';

export default function AuthPage({
  mode,
  theme,
  onToggleTheme,
  onNavigate,
  onAuthenticated,
  onRegistrationComplete,
}: AuthPageProps) {
  const go = (path: string) => (event: MouseEvent) => { event.preventDefault(); onNavigate(path); };
  return (
    <div className="au">
      <AuthShowcase />
      <div className="au-main">
        <div className="au-bar">
          <button type="button" className="au-logo" onClick={() => onNavigate('/')} aria-label="HookTrace, página inicial"><Logo /></button>
          <a className="au-home-link" href="/" onClick={go('/')} aria-label="Voltar à página inicial" title="Voltar à página inicial"><ArrowLeft size={14} /><span>Voltar</span></a>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
        <div className="au-card">
          <AuthTabs mode={mode} onNavigate={onNavigate} />
          <div className="au-swap" key={mode}>
            <header className="au-head"><h1>{COPY[mode].title}</h1><p>{COPY[mode].subtitle}</p></header>
            {mode === 'login'
              ? <LoginForm onAuthenticated={onAuthenticated} />
              : <RegisterForm onAuthenticated={onAuthenticated} onRegistrationComplete={onRegistrationComplete} />}
          </div>
        </div>
        <footer className="au-foot"><a href="/terms" onClick={go('/terms')}>Termos de Uso</a><a href="/privacy" onClick={go('/privacy')}>Política de Privacidade</a></footer>
      </div>
    </div>
  );
}
