import type { InputHTMLAttributes, ReactNode } from 'react';

type FieldProps = {
  id: string; label: string; icon: ReactNode; error?: string; trailing?: ReactNode; hint?: ReactNode;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'id'>;

export function Field({ id, label, icon, error, trailing, hint, ...input }: FieldProps) {
  return (
    <div className={`au-field${error ? ' invalid' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <div className="au-control">
        <span className="au-icon">{icon}</span>
        <input id={id} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} {...input} />
        {trailing}
      </div>
      {error && <p className="au-error" id={`${id}-error`}>{error}</p>}
      {hint}
    </div>
  );
}
