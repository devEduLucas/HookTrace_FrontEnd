export interface GuideStep {
  id: string;
  path: string;
  target: string;
  eyebrow: string;
  title: string;
  description: string;
  detail: string;
}

export interface GuideContext {
  endpointId?: number;
  eventId?: number;
}

/**
 * Builds a read-only walkthrough from the real records already available to
 * the signed-in account. Empty accounts receive useful explanatory fallbacks.
 */
export function buildGuideSteps({ endpointId, eventId }: GuideContext = {}): GuideStep[] {
  const steps: GuideStep[] = [
    {
      id: 'navigation',
      path: '/app/dashboard',
      target: '[data-tour="workspace-navigation"]',
      eyebrow: 'Seu workspace',
      title: 'Tudo começa por aqui',
      description: 'Este menu organiza as áreas principais do HookTrace: Visão geral, Endpoints, Eventos e Histórico de Replay.',
      detail: 'Você pode voltar a qualquer área pelo menu lateral. O cartão de ajuda fica aqui para repetir este guia quando precisar.',
    },
    {
      id: 'dashboard-metrics',
      path: '/app/dashboard',
      target: '[data-tour="dashboard-metrics"]',
      eyebrow: 'Visão geral',
      title: 'Entenda a atividade da sua integração',
      description: 'Os indicadores mostram quantos endpoints existem, quantos eventos chegaram e quantas tentativas de Replay foram executadas.',
      detail: 'Os números acompanham os registros do seu workspace. Um painel vazio é normal antes de conectar a primeira aplicação.',
    },
    {
      id: 'dashboard-activity',
      path: '/app/dashboard',
      target: '[data-tour="dashboard-activity"]',
      eyebrow: 'Visão geral',
      title: 'Acompanhe volume e resultados',
      description: 'O gráfico mostra o volume de eventos por dia. O resumo ao lado compara Replays bem-sucedidos e com falha.',
      detail: 'Abaixo, os eventos e Replays mais recentes permitem abrir diretamente o registro que você quer investigar.',
    },
    {
      id: 'endpoint-create',
      path: '/app/endpoints',
      target: '[data-tour="endpoint-create"]',
      eyebrow: 'Endpoints',
      title: 'Crie um ponto de captura',
      description: 'Cada endpoint representa uma integração que enviará requisições ao HookTrace. Dê um nome que ajude a reconhecer a origem, como “CifraWealth”.',
      detail: 'Criar um endpoint gera uma URL de captura exclusiva. O guia não cria endpoints: use o botão quando estiver pronto para configurar uma integração real.',
    },
    {
      id: 'endpoint-list',
      path: '/app/endpoints',
      target: '[data-tour="endpoint-list"]',
      eyebrow: 'Endpoints',
      title: 'Organize suas integrações',
      description: 'Os cartões mostram o nome, o status e o destino padrão de cada endpoint. Abra um cartão para acessar as configurações.',
      detail: 'Você pode manter vários endpoints, por exemplo um para cada serviço, ambiente ou origem de webhook.',
    },
  ];

  if (endpointId !== undefined) {
    steps.push(
      {
        id: 'endpoint-settings',
        path: `/app/endpoints/${endpointId}`,
        target: '[data-tour="endpoint-settings"]',
        eyebrow: 'Configuração',
        title: 'Controle o endpoint',
        description: 'Altere o nome e a descrição para identificar a integração. O controle “Endpoint ativo” permite pausar novas capturas sem excluir a configuração.',
        detail: 'Salvar alterações atualiza os dados do endpoint. Excluir remove o endpoint e os eventos associados; por isso, essa ação pede confirmação.',
      },
      {
        id: 'endpoint-capture',
        path: `/app/endpoints/${endpointId}`,
        target: '[data-tour="endpoint-capture"]',
        eyebrow: 'URL de captura',
        title: 'Conecte sua aplicação ao HookTrace',
        description: 'Copie a URL de captura e configure sua aplicação para enviar as requisições a ela. O HookTrace recebe o método, os headers, os parâmetros e o payload permitido pela configuração.',
        detail: 'A URL contém um token secreto e só é exibida integralmente quando é criada ou rotacionada. Guarde-a em uma variável secreta no servidor. Rotacionar invalida imediatamente a URL anterior.',
      },
      {
        id: 'endpoint-destination',
        path: `/app/endpoints/${endpointId}`,
        target: '[data-tour="endpoint-destination"]',
        eyebrow: 'Destino de Replay',
        title: 'Escolha para onde reenviar',
        description: 'O destino é o endereço que receberá a requisição quando você executar um Replay. Ele é diferente da URL de captura: captura recebe; destino recebe o reenvio.',
        detail: 'É opcional e pode ser sobrescrito em uma tentativa específica. Use uma URL de teste controlada por você. Endereços locais e privados são bloqueados por segurança.',
      },
    );
  } else {
    steps.push({
      id: 'endpoint-details-empty',
      path: '/app/endpoints',
      target: '[data-tour="endpoint-list"]',
      eyebrow: 'Configuração',
      title: 'O que existe dentro de um endpoint?',
      description: 'Ao abrir um cartão, você poderá editar nome e descrição, ativar ou pausar capturas, copiar ou rotacionar a URL secreta e configurar o destino de Replay.',
      detail: 'Ainda não há endpoint nesta conta. Depois de criar o primeiro, volte a esta área para explorar esses controles. O guia não cria registros de exemplo.',
    });
  }

  steps.push(
    {
      id: 'event-filters',
      path: '/app/events',
      target: '[data-tour="events-filters"]',
      eyebrow: 'Eventos',
      title: 'Encontre a requisição certa',
      description: 'Filtre os eventos pelo endpoint, método HTTP e intervalo de data e hora. Limpar remove os filtros aplicados.',
      detail: 'A lista é paginada. Cada linha identifica a requisição recebida, o endpoint de origem, o método, o tamanho do payload e o horário.',
    },
    {
      id: 'event-table',
      path: '/app/events',
      target: '[data-tour="events-table"]',
      eyebrow: 'Eventos',
      title: 'Abra uma requisição recebida',
      description: 'Selecione uma linha para abrir o Inspector. É ali que você investiga o conteúdo capturado e verifica o que realmente chegou.',
      detail: 'Se a lista estiver vazia, envie uma primeira requisição à URL de captura de um endpoint. Este guia não gera tráfego nem altera seu sistema.',
    },
  );

  if (eventId !== undefined) {
    steps.push(
      {
        id: 'event-inspector',
        path: `/app/events/${eventId}`,
        target: '[data-tour="event-inspector"]',
        eyebrow: 'Inspector',
        title: 'Investigue o conteúdo da requisição',
        description: 'Alterne entre Payload, Headers e Query string para analisar o corpo, os cabeçalhos e os parâmetros recebidos.',
        detail: 'O painel identifica dados sensíveis protegidos. Mesmo assim, trate payloads e cabeçalhos como informação potencialmente confidencial e evite compartilhar capturas sem revisar seu conteúdo.',
      },
      {
        id: 'event-replay',
        path: `/app/events/${eventId}`,
        target: '[data-tour="event-replay"]',
        eyebrow: 'Replay',
        title: 'Repita uma requisição sob controle',
        description: 'O Replay reenvia a requisição capturada para o destino padrão do endpoint ou para um destino alternativo informado naquela tentativa.',
        detail: 'Use primeiro um ambiente de teste: repetir uma chamada pode executar novamente uma operação no sistema de destino. Confira o método, o payload e o endereço antes de enviar.',
      },
    );
  } else {
    steps.push({
      id: 'event-inspector-empty',
      path: '/app/events',
      target: '[data-tour="events-table"]',
      eyebrow: 'Inspector e Replay',
      title: 'O que você poderá fazer em cada evento',
      description: 'Ao abrir um evento, o Inspector apresenta Payload, Headers e Query string. Na mesma tela você poderá excluir o registro ou iniciar um Replay.',
      detail: 'O Replay envia a requisição capturada ao destino configurado. Faça isso primeiro em um ambiente de teste, pois o sistema de destino pode executar a operação novamente.',
    });
  }

  steps.push({
    id: 'replay-history',
    path: '/app/replays',
    target: '[data-tour="replay-history"]',
    eyebrow: 'Histórico de Replay',
    title: 'Confira o resultado de cada tentativa',
    description: 'O histórico reúne as últimas tentativas, indicando sucesso ou falha, status HTTP, duração e o evento relacionado.',
    detail: 'Abra uma tentativa para consultar a resposta recebida do destino. Assim você compara o resultado do reenvio sem precisar executar a chamada novamente.',
  });

  return steps;
}
