import type { ReactNode } from 'react';
import { LoaderCircle, RefreshCw } from 'lucide-react';
import { Button } from '../../ui';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`panel ${className}`}>{children}</section>;
}

export function PageHeading({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description?: string; actions?: ReactNode }) {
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

export function MethodBadge({ method }: { method: string }) {
  return <span className={`method-badge method-${method.toLowerCase()}`}>{method}</span>;
}

export function StatusBadge({ active, label }: { active: boolean; label?: string }) {
  return <span className={`status-badge ${active ? 'is-active' : 'is-inactive'}`}><span />{label || (active ? 'Ativo' : 'Inativo')}</span>;
}

export function EmptyState({ icon, title, description, action }: { icon: ReactNode; title: string; description: string; action?: ReactNode }) {
  return <div className="empty-state"><div className="empty-icon">{icon}</div><h3>{title}</h3><p>{description}</p>{action}</div>;
}

export function LoadingState({ label = 'Carregando...' }: { label?: string }) {
  return <div className="loading-state"><LoaderCircle className="spin" size={20} />{label}</div>;
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return <div className="error-state"><div><strong>Não foi possível carregar os dados.</strong><p>{message}</p></div>{onRetry && <Button variant="secondary" size="sm" onClick={onRetry}><RefreshCw size={14} /> Tentar novamente</Button>}</div>;
}
