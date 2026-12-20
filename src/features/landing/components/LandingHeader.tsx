import { Button, Logo, ThemeToggle, type Theme } from '../../../ui';
import { NAV } from '../data/content';

export function LandingHeader({ active, theme, onToggleTheme, onNavigate }: { active: string; theme: Theme; onToggleTheme: () => void; onNavigate: (path: string) => void }) {
  return (
    <header className="lp-header"><div className="lp-header-in">
      <button type="button" onClick={() => onNavigate('/')} aria-label="HookTrace"><Logo /></button>
      <nav className="lp-nav">{NAV.map((item) => <a key={item.id} href={`#${item.id}`} className={active === item.id ? 'active' : ''} aria-current={active === item.id ? 'location' : undefined}>{item.label}</a>)}</nav>
      <div className="lp-actions"><ThemeToggle theme={theme} onToggle={onToggleTheme} /><Button variant="ghost" size="sm" onClick={() => onNavigate('/login')}>Entrar</Button><Button size="sm" onClick={() => onNavigate('/register')}>Criar conta</Button></div>
    </div></header>
  );
}
