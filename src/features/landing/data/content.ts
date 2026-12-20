export const NAV = [
  { id: 'captura', label: 'Captura' },
  { id: 'inspector', label: 'Inspector' },
  { id: 'replay', label: 'Replay' },
  { id: 'fluxo', label: 'Como funciona' },
] as const;

export const SAMPLES = [
  { method: 'POST', name: 'payment.succeeded', size: '618 B', signature: 'X-Signature', body: '{\n  "event": "payment.succeeded",\n  "amount": 149.90,\n  "status": "paid"\n}' },
  { method: 'POST', name: 'order.created', size: '1.2 KB', signature: 'X-Hub-Signature', body: '{\n  "event": "order.created",\n  "order": 4821,\n  "items": 3\n}' },
  { method: 'PUT', name: 'inventory.updated', size: '312 B', signature: 'X-Signature', body: '{\n  "event": "inventory.updated",\n  "sku": "CAM-204",\n  "stock": 18\n}' },
  { method: 'POST', name: 'invoice.failed', size: '540 B', signature: 'X-Signature', body: '{\n  "event": "invoice.failed",\n  "attempt": 2,\n  "status": "failed"\n}' },
];

export const FLOW_PATHS = [
  'M 122 42 C 195 42, 205 110, 272 110',
  'M 122 110 L 272 110',
  'M 122 178 C 195 178, 205 110, 272 110',
  'M 336 110 L 442 110',
];

export const FLOW_SOURCES = [
  { y: 22, name: 'Pagamentos', route: 'POST /invoice', tone: 'a' },
  { y: 90, name: 'Repositório Git', route: 'POST /release', tone: 'b' },
  { y: 158, name: 'ERP', route: 'PUT /orders', tone: 'c' },
];

export const CAPTURE_COMMAND = 'curl -X POST "$URL_DE_CAPTURA" \\\n  -H "Content-Type: application/json" \\\n  -d \'{"event":"order.created"}\'';

export const INSPECTOR_TABS = { payload: 'Payload', headers: 'Headers', query: 'Query' } as const;
export type InspectorTab = keyof typeof INSPECTOR_TABS;

export const INSPECTOR_PAYLOAD = '{\n  "event": "order.created",\n  "order": {\n    "id": 4821,\n    "total": 149.90,\n    "currency": "BRL"\n  }\n}';

export const INSPECTOR_ROWS: Record<'headers' | 'query', [key: string, value: string, masked: boolean][]> = {
  headers: [['Content-Type', 'application/json', false], ['User-Agent', 'Webhook-Client/1.0', false], ['Authorization', '••••••••••', true], ['X-Signature', '••••••••••', true], ['X-Request-Id', 'req_99f2k8d1', false]],
  query: [['source', 'checkout', false], ['reference', 'order_9281', false], ['api_key', '••••••••••', true]],
};

export const REPLAY_OUTCOMES = {
  ok: { label: '200 OK', tone: 'ok', title: 'Replay concluído', status: 'HTTP 200', ms: 142, body: '{\n  "received": true\n}' },
  bad: { label: '502', tone: 'warn', title: 'Destino respondeu com erro', status: 'HTTP 502', ms: 814, body: '{\n  "error": "bad_gateway"\n}' },
  timeout: { label: 'Timeout', tone: 'danger', title: 'Sem resposta do destino', status: 'Sem HTTP', ms: 10004, body: '' },
} as const;
export type ReplayOutcome = keyof typeof REPLAY_OUTCOMES;

export const STEPS = [
  { title: 'Crie um endpoint', text: 'Dê um nome e copie a URL de captura. Ela é exibida uma única vez.' },
  { title: 'Conecte o serviço', text: 'Cole a URL no serviço que envia os webhooks.' },
  { title: 'Inspecione os eventos', text: 'Filtre por método e período e abra headers, query e payload.' },
  { title: 'Reenvie com Replay', text: 'Envie o evento ao seu destino e veja a resposta na hora.' },
];

export const GUARANTEES = [
  { icon: 'lock', title: 'URL secreta', text: 'O token aparece uma vez. Se vazar, rotacione e a URL anterior deixa de funcionar.' },
  { icon: 'shield', title: 'Headers mascarados', text: 'Authorization e assinaturas são ocultados na inspeção.' },
  { icon: 'webhook', title: 'Evento original intacto', text: 'O Replay nunca altera o payload nem os headers capturados.' },
  { icon: 'refresh', title: 'Replay só para destinos públicos', text: 'URLs locais e privadas são bloqueadas pela API.' },
] as const;

export const DOCS_URL = 'https://github.com/devEduLucas/HookTrace_Backend/blob/main/docs/API.md';
