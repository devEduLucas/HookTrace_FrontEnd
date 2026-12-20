import { Fragment } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Logo, ThemeToggle, type Theme } from '../../ui';
import { DOCUMENTS, UPDATED_AT, type LegalDoc } from './data/documents';
import './legal.css';

type Props = { doc: LegalDoc; theme: Theme; onToggleTheme: () => void; onNavigate: (path: string) => void };

/** Destaca placeholders [ASSIM] para facilitar o preenchimento antes da publicação. */
const Text = ({ value }: { value: string }) => <>{value.split(/(\[[^\]]+\])/).map((part, index) => (part.startsWith('[') ? <mark key={index}>{part}</mark> : <Fragment key={index}>{part}</Fragment>))}</>;

export default function LegalPage({ doc, theme, onToggleTheme, onNavigate }: Props) {
  const content = DOCUMENTS[doc];
  const other: LegalDoc = doc === 'terms' ? 'privacy' : 'terms';
  return (
    <div className="lg">
      <header className="lg-bar"><button type="button" onClick={() => onNavigate('/')} aria-label="HookTrace, página inicial"><Logo /></button><ThemeToggle theme={theme} onToggle={onToggleTheme} /></header>
      <main className="lg-main">
        <button type="button" className="lg-back" onClick={() => onNavigate('/register')}><ArrowLeft size={15} /> Voltar ao cadastro</button>
        <h1>{content.title}</h1>
        <p className="lg-meta">Última atualização: <Text value={UPDATED_AT} /></p>
        <p className="lg-intro">{content.intro}</p>
        {content.sections.map((section) => (
          <section key={section.title}>
            <h2>{section.title}</h2>
            {section.paragraphs?.map((paragraph) => <p key={paragraph}><Text value={paragraph} /></p>)}
            {section.items && <ul>{section.items.map((item) => <li key={item}><Text value={item} /></li>)}</ul>}
          </section>
        ))}
        <footer><a href={`/${other}`} onClick={(event) => { event.preventDefault(); onNavigate(`/${other}`); }}>{DOCUMENTS[other].title}</a></footer>
      </main>
    </div>
  );
}
