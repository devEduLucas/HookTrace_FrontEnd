type Props = { checked: boolean; error?: string; onChange: (checked: boolean) => void };

export function ConsentCheckbox({ checked, error, onChange }: Props) {
  return (
    <div className={`au-consent${error ? ' invalid' : ''}`}>
      <label>
        <input id="terms" type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} aria-invalid={Boolean(error)} aria-describedby={error ? 'terms-error' : undefined} />
        <span className="au-box" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" /></svg></span>
        <span>
          Li e concordo com os <a href="/terms" target="_blank" rel="noreferrer">Termos de Uso</a> e com a <a href="/privacy" target="_blank" rel="noreferrer">Política de Privacidade</a>, incluindo o tratamento dos meus dados pessoais conforme a LGPD.
        </span>
      </label>
      {error && <p className="au-error" id="terms-error">{error}</p>}
    </div>
  );
}
