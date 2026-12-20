export const SHOWCASE_POINTS = [
  'URL de captura exclusiva para cada integração',
  'Headers, query e payload de cada requisição',
  'Replay do evento direto para o seu backend',
];

export const SHOWCASE_PACKETS = [
  { label: 'POST /orders', x: '-190px', y: '-120px', delay: 0 },
  { label: 'PUT /stock', x: '200px', y: '-80px', delay: 1.1 },
  { label: 'POST /payments', x: '-170px', y: '130px', delay: 2.2 },
  { label: 'POST /release', x: '190px', y: '120px', delay: 3.3 },
];

export const COPY = {
  login: { title: 'Bem-vindo de volta', subtitle: 'Entre para acessar seu workspace.' },
  register: { title: 'Crie sua conta', subtitle: 'Comece a inspecionar seus webhooks.' },
} as const;
