import { useState, type FormEvent } from 'react';
import { LoaderCircle, Mail } from 'lucide-react';
import { api, type User } from '../../../api';
import { Button } from '../../../ui';
import { useAuthSubmit } from '../hooks/useAuthSubmit';
import { isEmail } from '../lib/password';
import { Field } from './Field';
import { PasswordField } from './PasswordField';

export function LoginForm({ onAuthenticated }: { onAuthenticated: (user: User) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [shaking, setShaking] = useState(false);
  const { submitting, error, run } = useAuthSubmit(onAuthenticated);
  const errors = { email: isEmail(email) ? '' : 'Informe um e-mail válido.', password: password ? '' : 'Informe sua senha.' };
  const show = (field: keyof typeof errors) => ((touched[field] || submitted) ? errors[field] : '');
  const touch = (field: string) => () => setTouched((current) => ({ ...current, [field]: true }));

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    const invalid = (Object.keys(errors) as (keyof typeof errors)[]).find((field) => errors[field]);
    if (invalid) { setShaking(true); document.getElementById(invalid)?.focus(); return; }
    void run(async () => { await api.login(email.trim(), password); });
  };

  return (
    <form className={`au-form${shaking ? ' shake' : ''}`} onSubmit={submit} noValidate onAnimationEnd={(event) => { if (event.target === event.currentTarget) setShaking(false); }}>
      <Field id="email" label="E-mail" icon={<Mail size={17} />} type="email" value={email} onChange={(event) => setEmail(event.target.value)} onBlur={touch('email')} autoComplete="email" placeholder="voce@empresa.com" error={show('email')} autoFocus />
      <PasswordField id="password" label="Senha" value={password} onChange={(event) => setPassword(event.target.value)} onBlur={touch('password')} autoComplete="current-password" placeholder="Sua senha" error={show('password')} />
      {error && <div className="au-alert" role="alert">{error}</div>}
      <Button size="lg" className="full-width au-submit" disabled={submitting}>{submitting && <LoaderCircle className="spin" size={17} />}{submitting ? 'Entrando...' : 'Entrar'}</Button>
    </form>
  );
}
