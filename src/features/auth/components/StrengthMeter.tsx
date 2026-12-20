import { scorePassword } from '../lib/password';

export function StrengthMeter({ password }: { password: string }) {
  const { score, label } = scorePassword(password);
  return (
    <div className={`au-meter s${score}`} aria-live="polite">
      <div className="au-bars">{[1, 2, 3, 4].map((step) => <span key={step} className={step <= score ? 'on' : ''} />)}</div>
      <small>{password ? `Força da senha: ${label}` : 'Mínimo de 8 caracteres'}</small>
    </div>
  );
}
