import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import type { ReactNode } from 'react';

export function StatCard({ title, value, icon, detail, trend, good, onClick }: { title: string; value: number; icon: ReactNode; detail: string; trend?: string; good?: boolean; onClick?: () => void }) {
  return <button type="button" className={`stat-card ${onClick ? 'clickable' : ''}`} onClick={onClick}><div className="stat-top"><span>{title}</span><span className="stat-icon">{icon}</span></div><strong>{value.toLocaleString('pt-BR')}</strong><div className="stat-detail">{good && <CheckCircle2 size={13} />}{detail}</div>{trend && <span className="stat-trend"><ArrowUpRight size={13} />{trend}</span>}</button>;
}
