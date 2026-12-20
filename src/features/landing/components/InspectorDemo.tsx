import { useState } from 'react';
import { MethodBadge } from '../../../ui';
import { INSPECTOR_PAYLOAD, INSPECTOR_ROWS, INSPECTOR_TABS, type InspectorTab } from '../data/content';

export function InspectorDemo() {
  const [tab, setTab] = useState<InspectorTab>('payload');
  return (
    <div className="lp-panel">
      <div className="lp-panel-head"><div><MethodBadge method="POST" /><strong>order.created</strong></div><span>618 B</span></div>
      <div className="inspector-tabs">{(Object.keys(INSPECTOR_TABS) as InspectorTab[]).map((key) => <button type="button" key={key} className={tab === key ? 'selected' : ''} onClick={() => setTab(key)}>{INSPECTOR_TABS[key]}</button>)}</div>
      <div className="lp-panel-body" key={tab}>
        {tab === 'payload'
          ? <pre className="inspector-code">{INSPECTOR_PAYLOAD}</pre>
          : <div className="lp-rows">{INSPECTOR_ROWS[tab].map(([key, value, masked]) => <div key={key}><span>{key}</span><span className={masked ? 'lp-mask' : ''}>{value}</span></div>)}</div>}
      </div>
    </div>
  );
}
