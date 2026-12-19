import { useEffect, useState, type ReactNode } from 'react';
import { Moon, Sun, Webhook } from 'lucide-react';

export type Theme = 'dark' | 'light';

export function CountUp({ value }: { value: number }) {
  const [animated, setAnimated] = useState(0);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shown = reduced ? value : animated;
  useEffect(() => {
    if (reduced) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 700);
      setAnimated(Math.round(value * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, reduced]);
  return <>{shown.toLocaleString('pt-BR')}</>;
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="brand-lockup">
      <span className="brand-mark"><Webhook size={compact ? 18 : 20} strokeWidth={2.4} /></span>
      {!compact && <span className="brand-name">Hook<span>Trace</span></span>}
    </span>
  );
}

export function ThemeToggle({ theme, onToggle }: { theme: Theme; onToggle: () => void }) {
  return (
    <button className="icon-button theme-toggle" type="button" onClick={onToggle} aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'} title={theme === 'dark' ? 'Tema claro' : 'Tema escuro'}>
      {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  );
}

export function Button({ children, variant = 'primary', size = 'md', className = '', disabled, ...props }: {
  children: ReactNode; variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; size?: 'sm' | 'md' | 'lg'; className?: string; disabled?: boolean;
  type?: 'button' | 'submit' | 'reset'; onClick?: () => void;
}) {
  return <button className={`btn btn-${variant} btn-${size} ${className}`} disabled={disabled} {...props}>{children}</button>;
}

export function MethodBadge({ method }: { method: string }) {
  return <span className={`method-badge method-${method.toLowerCase()}`}>{method}</span>;
}
