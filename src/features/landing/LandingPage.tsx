import { useRef } from 'react';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { Button, Logo, type Theme } from '../../ui';
import { reveal, useReveal } from '../../motion';
import { CaptureTerminal } from './components/CaptureTerminal';
import { Guarantees } from './components/Guarantees';
import { HeroVisual } from './components/HeroVisual';
import { InspectorDemo } from './components/InspectorDemo';
import { LandingHeader } from './components/LandingHeader';
import { ReplayDemo } from './components/ReplayDemo';
import { Words } from './components/Words';
import { Workflow } from './components/Workflow';
import { DOCS_URL } from './data/content';
import { usePageScroll } from './hooks/usePageScroll';
import { useScrollSpy } from './hooks/useScrollSpy';
import './landing.css';

type Props = { theme: Theme; onToggleTheme: () => void; onNavigate: (path: string) => void };

export default function LandingPage({ theme, onToggleTheme, onNavigate }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const active = useScrollSpy();
  useReveal();
  usePageScroll(rootRef);
  return (
    <div className="lp" ref={rootRef}>
      <div className="lp-progress" />
      <LandingHeader active={active} theme={theme} onToggleTheme={onToggleTheme} onNavigate={onNavigate} />

      <section className="lp-hero" id="inicio" data-spy><div className="lp-wrap lp-hero-grid">
        <div>
          <h1 className="lp-h1 lp-split" data-split><Words text="Entenda" /> <em><Words text="cada requisição." start={1} /></em></h1>
          <p className="lp-lead" {...reveal(2)}>Receba webhooks em uma URL sua, veja cada detalhe da requisição e reenvie o evento quando o seu código estiver corrigido.</p>
          <div className="lp-cta-row" {...reveal(3)}><Button size="lg" onClick={() => onNavigate('/register')}>Começar gratuitamente <ArrowRight size={16} /></Button><Button size="lg" variant="secondary" onClick={() => onNavigate('/login')}>Entrar</Button></div>
        </div>
        <div {...reveal(2, 'right')}><div className="lp-parallax"><HeroVisual /></div></div>
      </div></section>

      <section className="lp-section" id="captura" data-spy><div className="lp-wrap lp-two">
        <div className="lp-col-copy">
          <h2 className="lp-h2 lp-split" data-split><Words text="Uma URL para cada integração." /></h2>
          <p className="lp-copy" {...reveal(1)}>Crie um endpoint, cole a URL no serviço que envia os webhooks e cada requisição é salva exatamente como chegou.</p>
          <ul className="lp-list" {...reveal(2)}><li>URL secreta, exibida uma única vez</li><li>Rotação de token quando precisar</li><li>Endpoint pausado não captura novas requisições</li></ul>
        </div>
        <div {...reveal(1, 'right')}><CaptureTerminal /></div>
      </div></section>

      <section className="lp-section lp-alt" id="inspector" data-spy><div className="lp-wrap lp-two rev">
        <div className="lp-col-copy">
          <h2 className="lp-h2 lp-split" data-split><Words text="Veja o que chegou, byte a byte." /></h2>
          <p className="lp-copy" {...reveal(1)}>Método, headers, query string e payload em um só lugar. Dados sensíveis ficam mascarados.</p>
          <ul className="lp-list" {...reveal(2)}><li>Payload JSON, texto ou binário</li><li>Query string original preservada</li><li>Filtros por endpoint, método e período</li></ul>
        </div>
        <div {...reveal(1, 'left')}><InspectorDemo /></div>
      </div></section>

      <section className="lp-section" id="replay" data-spy><div className="lp-wrap lp-two">
        <div className="lp-col-copy">
          <h2 className="lp-h2 lp-split" data-split><Words text="Corrigiu o bug? Reenvie o evento." /></h2>
          <p className="lp-copy" {...reveal(1)}>Execute o Replay para o destino padrão do endpoint ou para outra URL e veja o resultado na hora.</p>
          <ul className="lp-list" {...reveal(2)}><li>Sucesso, erro HTTP e timeout aparecem de forma distinta</li><li>Cada tentativa fica no histórico</li><li>Nada é reenviado automaticamente</li></ul>
        </div>
        <div {...reveal(1, 'right')}><ReplayDemo /></div>
      </div></section>

      <section className="lp-section lp-alt" id="fluxo" data-spy><div className="lp-wrap lp-two">
        <div className="lp-col-copy lp-sticky">
          <h2 className="lp-h2 lp-split" data-split><Words text="Do primeiro webhook ao Replay." /></h2>
          <p className="lp-copy" {...reveal(1)}>Quatro passos e você já está inspecionando requisições reais.</p>
        </div>
        <Workflow />
      </div></section>

      <Guarantees />

      <section className="lp-wrap"><div className="lp-final" {...reveal(0, 'scale')}>
        <h2 className="lp-h2">Pronto para ver cada requisição?</h2>
        <Button size="lg" onClick={() => onNavigate('/register')}>Criar minha conta <ArrowRight size={16} /></Button>
      </div></section>

      <footer className="lp-footer"><div className="lp-wrap"><Logo /><a href={DOCS_URL} target="_blank" rel="noreferrer">Documentação da API <ExternalLink size={13} /></a></div></footer>
    </div>
  );
}
