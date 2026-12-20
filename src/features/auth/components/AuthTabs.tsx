import type { AuthMode } from '../types';

export function AuthTabs({ mode, onNavigate }: { mode: AuthMode; onNavigate: (path: string) => void }) {
  return (
    <nav className="au-tabs" data-mode={mode} aria-label="Acesso">
      <span className="au-tab-ind" />
      <button type="button" className={mode === 'login' ? 'active' : ''} aria-current={mode === 'login' ? 'page' : undefined} onClick={() => onNavigate('/login')}>Entrar</button>
      <button type="button" className={mode === 'register' ? 'active' : ''} aria-current={mode === 'register' ? 'page' : undefined} onClick={() => onNavigate('/register')}>Criar conta</button>
    </nav>
  );
}
