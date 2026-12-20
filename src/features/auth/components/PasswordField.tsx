import { useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { Field } from './Field';

type Props = { id: string; label: string; error?: string; hint?: ReactNode } & Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'type'>;

export function PasswordField({ id, label, error, hint, ...input }: Props) {
  const [visible, setVisible] = useState(false);
  const [caps, setCaps] = useState(false);
  const { onBlur, onKeyUp, ...restInput } = input;

  return (
    <Field
      id={id} label={label} error={error} icon={<Lock size={17} />}
      type={visible ? 'text' : 'password'}
      onKeyUp={(event) => { setCaps(event.getModifierState('CapsLock')); onKeyUp?.(event); }}
      onBlur={(event) => { setCaps(false); onBlur?.(event); }}
      trailing={<button type="button" className="au-eye" onClick={() => setVisible(!visible)} aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'} aria-pressed={visible}>{visible ? <EyeOff size={17} /> : <Eye size={17} />}</button>}
      hint={<>{caps && <p className="au-warn">Caps Lock está ativado.</p>}{hint}</>}
      {...restInput}
    />
  );
}
