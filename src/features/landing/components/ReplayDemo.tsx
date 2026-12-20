import { useState } from 'react';
import { Send } from 'lucide-react';
import { CountUp } from '../../../ui';
import { REPLAY_OUTCOMES, type ReplayOutcome } from '../data/content';

export function ReplayDemo() {
  const [state, setState] = useState<ReplayOutcome>('ok');
  const outcome = REPLAY_OUTCOMES[state];
  return (
    <div className="lp-panel">
      <div className="lp-panel-head"><div><Send size={15} /><strong>Replay do evento #985</strong></div>
        <div className="lp-seg">{(Object.keys(REPLAY_OUTCOMES) as ReplayOutcome[]).map((key) => <button type="button" key={key} className={`${state === key ? 'on' : ''} ${REPLAY_OUTCOMES[key].tone}`} onClick={() => setState(key)}>{REPLAY_OUTCOMES[key].label}</button>)}</div></div>
      <div className="lp-panel-body" key={state}>
        <div className={`lp-result ${outcome.tone}`}><div><strong>{outcome.title}</strong><span>{outcome.status}</span></div><b><CountUp value={outcome.ms} /> ms</b></div>
        {outcome.body && <pre className="inspector-code">{outcome.body}</pre>}
      </div>
    </div>
  );
}
