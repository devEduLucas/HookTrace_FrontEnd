import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../../motion';
import { CAPTURE_COMMAND } from '../data/content';
import { useInView } from '../hooks/useInView';

export function CaptureTerminal() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref);
  const [chars, setChars] = useState(0);
  const [done, setDone] = useState(false);
  const reduced = prefersReducedMotion();
  useEffect(() => {
    if (!seen || reduced) return;
    let index = 0;
    let wait = 0;
    const timer = window.setInterval(() => {
      index += 2;
      setChars(Math.min(index, CAPTURE_COMMAND.length));
      if (index >= CAPTURE_COMMAND.length) { window.clearInterval(timer); wait = window.setTimeout(() => setDone(true), 350); }
    }, 22);
    return () => { window.clearInterval(timer); window.clearTimeout(wait); };
  }, [seen, reduced]);
  const shown = reduced ? CAPTURE_COMMAND.length : chars;
  const finished = reduced ? seen : done;
  return (
    <div className="lp-term" ref={ref}>
      <pre>{CAPTURE_COMMAND.slice(0, shown)}{!finished && <span className="lp-caret" />}</pre>
      {finished && <div className="lp-response"><span className="lp-chip ok">202 Accepted</span><span>Evento #985 salvo</span></div>}
    </div>
  );
}
