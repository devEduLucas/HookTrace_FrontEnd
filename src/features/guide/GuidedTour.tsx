import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Compass, X } from 'lucide-react';
import type { GuideStep } from './guideSteps';
import './guide.css';

interface GuidedTourProps {
  step: GuideStep;
  index: number;
  total: number;
  onPrevious: () => void;
  onNext: () => void;
  onClose: () => void;
}

interface HighlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export function GuidedTour({
  step,
  index,
  total,
  onPrevious,
  onNext,
  onClose,
}: GuidedTourProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const [rect, setRect] = useState<HighlightRect | null>(null);
  const [ready, setReady] = useState(false);
  const isLast = index === total - 1;
  const progress = ((index + 1) / total) * 100;

  useEffect(() => {
    setRect(null);
    setReady(false);
    titleRef.current?.focus({ preventScroll: true });

    let cancelled = false;
    let timeout = 0;
    let frame = 0;
    let target: HTMLElement | null = null;
    const startedAt = performance.now();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const measure = () => {
      if (cancelled) return;
      if (!target?.isConnected) {
        setRect(null);
        return;
      }

      const bounds = target.getBoundingClientRect();
      const padding = 7;
      const nextRect = {
        top: Math.max(8, bounds.top - padding),
        left: Math.max(8, bounds.left - padding),
        width: Math.min(window.innerWidth - 16, bounds.width + padding * 2),
        height: Math.min(window.innerHeight - 16, bounds.height + padding * 2),
      };
      setRect(nextRect);
    };

    const scheduleMeasure = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(measure);
    };

    const locate = () => {
      if (cancelled) return;
      const candidate = document.querySelector<HTMLElement>(step.target);

      if (candidate && candidate.getClientRects().length > 0) {
        target = candidate;
        const top = window.scrollY + candidate.getBoundingClientRect().top - 110;
        window.scrollTo({
          top: Math.max(0, top),
          behavior: reducedMotion ? 'instant' : 'smooth',
        });
        setReady(true);
        scheduleMeasure();
        return;
      }

      if (performance.now() - startedAt < 3500) {
        timeout = window.setTimeout(locate, 60);
      } else {
        setReady(true);
      }
    };

    const observer = new MutationObserver(() => {
      if (!target?.isConnected) locate();
      else scheduleMeasure();
    });
    observer.observe(document.getElementById('root') ?? document.body, {
      childList: true,
      subtree: true,
    });

    locate();
    window.addEventListener('resize', scheduleMeasure);
    window.addEventListener('scroll', scheduleMeasure, true);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', scheduleMeasure);
      window.removeEventListener('scroll', scheduleMeasure, true);
    };
  }, [step]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === 'ArrowRight' && ready) {
        event.preventDefault();
        onNext();
      } else if (event.key === 'ArrowLeft' && index > 0 && ready) {
        event.preventDefault();
        onPrevious();
      } else if (event.key === 'Tab') {
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled)');
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [index, ready, onClose, onNext, onPrevious]);

  useEffect(() => {
    const handlePopState = () => onClose();
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [onClose]);

  return (
    <div className="guide-layer" data-guide-layer>
      <div className="guide-interaction-blocker" aria-hidden="true" />
      {rect ? (
        <div
          className="guide-spotlight"
          aria-hidden="true"
          style={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
          }}
        />
      ) : (
        <div className="guide-scrim" aria-hidden="true" />
      )}

      <section
        ref={dialogRef}
        className="guide-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="guide-title"
        aria-describedby="guide-description"
        aria-roledescription="etapa do guia"
      >
        <div className="guide-card-header">
          <span className="guide-brand"><Compass size={18} /> Guia do HookTrace</span>
          <button type="button" className="guide-close" onClick={onClose} aria-label="Sair do guia">
            <X size={18} />
          </button>
        </div>

        <div className="guide-progress" aria-label={`Progresso: etapa ${index + 1} de ${total}`}>
          <span style={{ width: `${progress}%` }} />
        </div>

        <div className="guide-content" key={step.id}>
          <div className="guide-step-meta">
            <span>{step.eyebrow}</span>
            <span>Passo {index + 1} de {total}</span>
          </div>
          <h2 id="guide-title" ref={titleRef} tabIndex={-1}>{step.title}</h2>
          <p id="guide-description">{step.description}</p>
          <div className="guide-tip">
            <span className="guide-tip-mark"><Check size={14} /></span>
            <p>{step.detail}</p>
          </div>
          {!ready && <p className="guide-loading" role="status">Localizando esta área…</p>}
          {ready && !rect && (
            <p className="guide-loading" role="status">
              Esta área pode estar fora da tela ou indisponível enquanto não houver registros. Você pode continuar e consultar a explicação.
            </p>
          )}
        </div>

        <div className="guide-card-footer">
          <button type="button" className="guide-secondary" onClick={onClose}>Sair do guia</button>
          <div className="guide-navigation">
            <button type="button" className="guide-previous" onClick={onPrevious} disabled={index === 0 || !ready}>
              <ArrowLeft size={16} /> Voltar
            </button>
            <button type="button" className="guide-next" onClick={onNext} disabled={!ready}>
              {isLast ? 'Concluir' : 'Próximo'}
              {isLast ? <Check size={16} /> : <ArrowRight size={16} />}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
