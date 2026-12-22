import { useState, type FormEvent } from 'react';
import { Check, LoaderCircle, Mail, User as UserIcon } from 'lucide-react';
import { api, type User } from '../../../api';
import { Button } from '../../../ui';
import { useAuthSubmit } from '../hooks/useAuthSubmit';
import { isEmail, utf8Bytes } from '../lib/password';
import { ConsentCheckbox } from './ConsentCheckbox';
import { Field } from './Field';
import { PasswordField } from './PasswordField';
import { StrengthMeter } from './StrengthMeter';

type RegisterFormProps = {
  onAuthenticated: (user: User) => void;
  onRegistrationComplete: () => void;
};

export function RegisterForm({ onAuthenticated, onRegistrationComplete }: RegisterFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [terms, setTerms] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [shaking, setShaking] = useState(false);
  const { submitting, error, run } = useAuthSubmit(onAuthenticated);
  const errors = {
    name: name.trim().length >= 2 ? '' : 'Informe seu nome completo.',
    email: isEmail(email) ? '' : 'Informe um e-mail válido.',
    password: password.length < 8 ? 'Use pelo menos 8 caracteres.' : utf8Bytes(password) > 72 ? 'A senha deve ter no máximo 72 bytes.' : '',
    confirm: confirm === password ? '' : 'As senhas não coincidem.',
    terms: terms ? '' : 'Aceite os termos e a política para criar sua conta.',
  };
  const show = (field: keyof typeof errors) => ((touched[field] || submitted) ? errors[field] : '');
  const touch = (field: string) => () => setTouched((current) => ({ ...current, [field]: true }));

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    const invalid = (Object.keys(errors) as (keyof typeof errors)[]).find((field) => errors[field]);
    if (invalid) { setShaking(true); document.getElementById(invalid)?.focus(); return; }
    void run(
      async () => { await api.register(name.trim(), email.trim(), password); },
      { authenticate: false, onSuccess: onRegistrationComplete },
    );
  };

  return (
    <form className={`au-form${shaking ? ' shake' : ''}`} onSubmit={submit} noValidate onAnimationEnd={(event) => { if (event.target === event.currentTarget) setShaking(false); }}>
      <Field id="name" label="Nome completo" icon={<UserIcon size={17} />} value={name} onChange={(event) => setName(event.target.value)} onBlur={touch('name')} autoComplete="name" placeholder="Seu nome" error={show('name')} autoFocus />
      <Field id="email" label="E-mail" icon={<Mail size={17} />} type="email" value={email} onChange={(event) => setEmail(event.target.value)} onBlur={touch('email')} autoComplete="email" placeholder="voce@empresa.com" error={show('email')} />
      <PasswordField id="password" label="Senha" value={password} onChange={(event) => setPassword(event.target.value)} onBlur={touch('password')} autoComplete="new-password" placeholder="Crie uma senha" error={show('password')} hint={<StrengthMeter password={password} />} />
      <PasswordField id="confirm" label="Confirmar senha" value={confirm} onChange={(event) => setConfirm(event.target.value)} onBlur={touch('confirm')} autoComplete="new-password" placeholder="Repita a senha" error={show('confirm')} hint={confirm && confirm === password ? <p className="au-ok"><Check size={13} /> As senhas coincidem</p> : undefined} />
      <ConsentCheckbox checked={terms} onChange={setTerms} error={show('terms')} />
      {error && <div className="au-alert" role="alert">{error}</div>}
      <Button size="lg" className="full-width au-submit" disabled={submitting}>{submitting && <LoaderCircle className="spin" size={17} />}{submitting ? 'Criando conta...' : 'Criar conta'}</Button>
    </form>
  );
}
