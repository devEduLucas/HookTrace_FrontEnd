export type LegalDoc = 'terms' | 'privacy';
export type LegalSection = { title: string; paragraphs?: string[]; items?: string[] };

export const UPDATED_AT = '[DATA DA ÚLTIMA ATUALIZAÇÃO]';

export const DOCUMENTS: Record<LegalDoc, { title: string; intro: string; sections: LegalSection[] }> = {
  terms: {
    title: 'Termos de Uso',
    intro: 'Estes termos regem o uso do HookTrace, plataforma para receber, inspecionar e reenviar webhooks. Ao criar uma conta, você concorda com eles.',
    sections: [
      { title: '1. O serviço', paragraphs: ['O HookTrace gera URLs de captura, registra as requisições HTTP recebidas, permite inspecioná-las e reenviá-las (Replay) para um destino configurado por você. O Replay é manual e síncrono.'] },
      { title: '2. Conta e segurança', items: ['Você deve informar dados verdadeiros e manter sua senha em sigilo.', 'A URL de captura é um segredo: quem a conhece pode enviar eventos ao seu endpoint. Rotacione-a se suspeitar de vazamento.', 'Você é responsável pelas atividades realizadas na sua conta.'] },
      { title: '3. Uso aceitável', paragraphs: ['É proibido:'], items: ['Usar o Replay contra sistemas sem autorização do responsável.', 'Tentar burlar limites, bloqueios de destinos privados ou outras proteções da plataforma.', 'Enviar conteúdo ilícito ou que viole direitos de terceiros.', 'Sobrecarregar o serviço ou tentar acessar dados de outros usuários.'] },
      { title: '4. Dados capturados', paragraphs: ['O conteúdo recebido nos seus endpoints pode incluir dados pessoais de terceiros. Você é responsável por ter base legal para tratá-los e por configurar apenas integrações que você tem direito de usar. A plataforma executa operações solicitadas pelo usuário, incluindo captura, armazenamento, inspeção e, quando solicitado, reenvio por Replay. A definição dos papéis de controlador e operador deve considerar cada operação e ser validada juridicamente.'] },
      { title: '5. Retenção e exclusão', paragraphs: ['Você pode excluir endpoints e eventos pela interface. Eventos e suas tentativas de Replay também podem ser removidos automaticamente após o período de retenção de [PRAZO DE RETENÇÃO (padrão de 90 dias; configurável)].'] },
      { title: '6. Disponibilidade e responsabilidade', paragraphs: ['Empregamos esforços razoáveis para manter o serviço disponível, mas não garantimos funcionamento ininterrupto. Na extensão permitida em lei, não nos responsabilizamos por danos indiretos decorrentes do uso ou da indisponibilidade do serviço.'] },
      { title: '7. Alterações', paragraphs: ['Podemos atualizar estes termos. Mudanças relevantes serão comunicadas e a versão vigente ficará sempre disponível nesta página.'] },
      { title: '8. Contato e foro', paragraphs: ['Dúvidas: [E-MAIL DE CONTATO]. Foro: [COMARCA/CIDADE], conforme a legislação brasileira.'] },
    ],
  },
  privacy: {
    title: 'Política de Privacidade',
    intro: 'Esta política explica como o HookTrace trata dados pessoais, em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018, LGPD).',
    sections: [
      { title: '1. Controlador', paragraphs: ['[NOME OU RAZÃO SOCIAL], [CNPJ/CPF], [ENDEREÇO]. Contato: [E-MAIL DE CONTATO].'] },
      { title: '2. Dados que tratamos', items: ['Conta: nome e e-mail informados no cadastro. A senha é armazenada apenas como hash.', 'Uso: endpoints criados, eventos capturados e tentativas de Replay.', 'Conteúdo capturado: método, headers, query string e corpo das requisições enviadas aos seus endpoints. Headers sensíveis e query string são criptografados em repouso.', 'Técnicos: o IP de origem é usado pelos controles de limitação de abuso; os contadores do limitador persistem identificadores protegidos por HMAC, sem armazenar o IP ou o e-mail em claro nesse mecanismo.'] },
      { title: '3. Finalidades e bases legais', items: ['Criar e manter sua conta e prestar o serviço (execução de contrato, art. 7º, V).', 'Proteger a plataforma contra fraudes e abusos (legítimo interesse, art. 7º, IX).', 'Cumprir obrigações legais ou regulatórias (art. 7º, II).'] },
      { title: '4. Compartilhamento', paragraphs: ['Não vendemos dados pessoais. Podemos compartilhá-los com provedores de infraestrutura e e-mail necessários à operação: [LISTAR PROVEDORES].'] },
      { title: '5. Retenção', paragraphs: ['Os dados da conta são mantidos enquanto ela estiver ativa. Eventos e suas tentativas de Replay são removidos conforme o prazo configurado de [PRAZO DE RETENÇÃO (padrão de 90 dias; configurável)] ou quando você os exclui. O prazo e o procedimento de exclusão dos demais dados devem ser confirmados antes da publicação desta política.'] },
      { title: '6. Segurança', items: ['Senhas armazenadas como hash BCrypt; refresh tokens armazenados como hash SHA-256; access JWT com expiração padrão de 15 minutos (configurável).', 'Query strings originais e headers classificados como sensíveis são criptografados em repouso com AES-256-GCM. O corpo da requisição é armazenado como bytes; esta política não afirma que o payload bruto seja criptografado em repouso.', 'Isolamento: cada usuário acessa apenas os próprios dados.', 'Proteção contra reenvio para destinos locais ou privados.'] },
      { title: '7. Seus direitos', paragraphs: ['Conforme o art. 18 da LGPD, você pode solicitar confirmação do tratamento, acesso, correção, anonimização, bloqueio ou eliminação, portabilidade, informações sobre compartilhamento e revogação do consentimento, quando aplicável. Envie o pedido para [E-MAIL DO ENCARREGADO].'] },
      { title: '8. Armazenamento no navegador', paragraphs: ['Usamos sessionStorage para manter os tokens de autenticação durante a sessão e localStorage para lembrar o tema escolhido. A aplicação web não usa cookies próprios para manter a autenticação; provedores externos e infraestrutura devem ser descritos na seção de compartilhamento.'] },
      { title: '9. Alterações', paragraphs: ['Esta política pode ser atualizada. A versão vigente fica sempre disponível nesta página.'] },
    ],
  },
};
