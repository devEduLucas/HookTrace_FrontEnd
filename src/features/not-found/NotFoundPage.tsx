import { CircleHelp, House, LogIn } from 'lucide-react';
import { Button, Logo } from '../../ui';
import './not-found.css';

type NotFoundPageProps = {
  onNavigate: (path: string) => void;
};

export function NotFoundPage({ onNavigate }: NotFoundPageProps) {
  return (
    <div className="nf-page">
      <section className="nf-card" aria-labelledby="nf-title">
        <header className="nf-header">
          <Logo />
          <span className="nf-status"><span /> ROTA NÃO ENCONTRADA</span>
        </header>

        <main className="nf-content">
          <div className="nf-visual" aria-hidden="true">
            <span className="nf-code">404</span>
            <div className="nf-icon"><CircleHelp size={34} strokeWidth={1.6} /></div>
          </div>

          <p className="nf-kicker">ERRO 404</p>
          <h1 id="nf-title">Não encontramos essa página.</h1>
          <p className="nf-description">
            O endereço pode estar incorreto ou a página pode ter sido movida.
            Confira o link ou volte para uma área conhecida do HookTrace.
          </p>

          <div className="nf-actions">
            <Button type="button" size="lg" onClick={() => onNavigate('/')}>
              <House size={16} /> Voltar ao início
            </Button>
            <Button type="button" size="lg" variant="secondary" onClick={() => onNavigate('/login')}>
              <LogIn size={16} /> Entrar na plataforma
            </Button>
          </div>
        </main>

        <footer className="nf-footer">
          <span>HookTrace</span>
          <span>Understand every request.</span>
        </footer>
      </section>
    </div>
  );
}
