/**
 * Conteúdo centralizado do site da Seibel Engenharia.
 * Todos os textos, metadados técnicos e pontos de contato vivem neste arquivo
 * para facilitar atualizações futuras sem tocar nos componentes.
 *
 * ATENÇÃO: Campos marcados com `*Placeholder: true` (WhatsApp, e-mail e endereço
 * completo) aguardam os dados definitivos do Eng. Eduardo Seibel antes da
 * publicação em produção.
 */

export interface ProfessionalInfo {
  fullName: string;
  shortName: string;
  brandName: string;
  wordmark: string;
  initials: string;
  role: string;
  crea: string;
  city: string;
  regionCoverage: string;
  coordinates: string;
  address: string;
  addressPlaceholder: boolean;
  email: string;
  emailPlaceholder: boolean;
  whatsappNumber: string;
  whatsappDisplay: string;
  whatsappPlaceholder: boolean;
  instagram: string;
  instagramUrl: string;
  slogan: string;
  floatingMessage: string;
}

export const professional: ProfessionalInfo = {
  fullName: 'Eduardo Seibel',
  shortName: 'Eng. Eduardo Seibel',
  brandName: 'Seibel Engenharia',
  wordmark: 'SEIBEL ENGENHARIA',
  initials: 'SE',
  role: 'Engenheiro Civil · Projetos e Consultoria',
  crea: 'CREA-ES 053434/D',
  city: 'Nova Venécia - ES',
  regionCoverage:
    'Presencial em Nova Venécia - ES e região · Projetos e consultoria online para todo o ES e Brasil',
  coordinates: '18° 43\' 07" S · 40° 24\' 01" W',
  // Usuário informou: Av. Vitória, Sala xxx - 2º Andar - Centro, Nova Venécia - ES, 29830-000 — completar número da sala quando confirmado.
  address: 'Av. Vitória, 2º Andar — Centro, Nova Venécia - ES, 29830-000',
  addressPlaceholder: false,
  // Substituir pelo e-mail corporativo oficial se diferente.
  email: 'contato@seibelengenharia.com.br',
  emailPlaceholder: true,
  whatsappNumber: '5527997212395',
  whatsappDisplay: '(27) 99721-2395',
  whatsappPlaceholder: false,
  instagram: '@eduardoseibel.eng',
  instagramUrl: 'https://www.instagram.com/eduardoseibel.eng/',
  slogan: 'Somos construção e movimento.',
  floatingMessage:
    'Olá, Eng. Eduardo! Vim pelo site da Seibel Engenharia e gostaria de conversar sobre um projeto ou orçamento.',
};

export const footerNote =
  'Apresentação conceitual · Imagens ilustrativas preparadas para receber o portfólio real da Seibel Engenharia.';

export function buildWhatsAppUrl(message: string): string {
  const digits = professional.whatsappNumber.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export interface NavItem {
  label: string;
  href: string;
}

export const nav: NavItem[] = [
  {label: 'Na Prática', href: '#obras'},
  {label: 'Etapas', href: '#etapas'},
  {label: 'Serviços', href: '#servicos'},
  {label: 'Sobre', href: '#sobre'},
  {label: 'Dúvidas', href: '#faq'},
];

export const hero = {
  eyebrow: 'SEIBEL ENGENHARIA · CREA-ES 053434/D',
  titleBefore: 'Somos construção e ',
  titleSerif: 'movimento',
  titleAfter: '.',
  subtitle:
    'Projetos de engenharia civil, compatibilização técnica e consultoria de obra com precisão estrutural, previsibilidade de custos e responsabilidade em cada etapa.',
  primaryCta: {
    label: 'Explorar portfólio',
    href: '#obras',
  },
  secondaryCta: {
    label: 'Solicitar orçamento',
    href: '#orcamento',
  },
  kicker: 'Projetos e Consultoria · Engenharia Civil',
  site: 'Nova Venécia - ES · 18° 43\' 07" S · 40° 24\' 01" W',
  veilPrompt: 'Role para construir do terreno à obra pronta',
  telemetry: [
    {label: 'Registro', value: 'CREA-ES 053434/D'},
    {label: 'Base', value: 'Nova Venécia · ES'},
    {label: 'Escopo', value: 'Residencial & Comercial'},
  ],
  stagesPreview: [
    {
      code: '01',
      label: 'TERRENO',
      badge: 'FASE 01 · TERRENO & PROJETO',
      title: 'Estudo topográfico e projeto compatibilizado.',
      body: 'Tudo começa no terreno demarcado e no traço técnico: implantação inteligente, cálculo estrutural e compatibilização antes da primeira escavação.',
    },
    {
      code: '02',
      label: 'ESTRUTURA',
      badge: 'FASE 02 · ESTRUTURA & OBRA',
      title: 'Do papel ao concreto armado com rigor.',
      body: 'Fundações, pilares, vigas e lajes executados sob conferência técnica constante — zero improviso, controle de custos e fidelidade ao projeto.',
    },
    {
      code: '03',
      label: 'OBRA PRONTA',
      badge: 'FASE 03 · OBRA PRONTA',
      title: 'Precisão entregue em cada detalhe.',
      body: 'Da primeira linha no papel às chaves na mão: conforto construtivo, acabamento alinhado à arquitetura e tranquilidade total para construir.',
    },
  ],
};

export const reelIntro = {
  eyebrow: 'Na prática',
  headingBefore: 'Do traço técnico à obra ',
  headingSerif: 'concretizada',
  headingAfter: '.',
  body: 'Cada empreendimento nasce de decisões técnicas claras: compatibilização entre disciplinas, especificações realistas e acompanhamento próximo para evitar retrabalho no canteiro.',
};

export interface ReelItem {
  tag: string;
  title: string;
  body: string;
  image: string;
  category: string;
  spec: string;
}

export const reelItems: ReelItem[] = [
  {
    tag: '01 · Projetos',
    title: 'Projetos & Compatibilização',
    body: 'Integração entre arquitetura, estrutura, instalações elétricas e hidrossanitárias para eliminar conflitos antes da execução.',
    image: './media/reel-projetos.webp',
    category: 'Engenharia de Projetos',
    spec: 'BIM / CAD · NBR · ART',
  },
  {
    tag: '02 · Canteiro',
    title: 'Acompanhamento de Obra',
    body: 'Visitas técnicas programadas, conferência de armaduras, concretagens e rigor no controle de execução conforme projeto.',
    image: './media/reel-obras.webp',
    category: 'Gestão Técnica',
    spec: 'Vistorias · Relatórios · Qualidade',
  },
  {
    tag: '03 · Comercial',
    title: 'Reformas Comerciais',
    body: 'Adequações funcionais e estruturais planejadas para prazos curtos, segurança normativa e continuidade operacional.',
    image: './media/reel-comercial.webp',
    category: 'Espaços Corporativos',
    spec: 'Prazo · Normas · Viabilidade',
  },
  {
    tag: '04 · Residencial',
    title: 'Obras Residenciais',
    body: 'Casas planejadas com eficiência estrutural, conforto construtivo e previsibilidade financeira da fundação ao acabamento.',
    image: './media/reel-residencial.webp',
    category: 'Alto Padrão & Sob Medida',
    spec: 'Fundação · Estrutura · Acabamento',
  },
  {
    tag: '05 · Consultoria',
    title: 'Consultoria & Laudos',
    body: 'Análises de viabilidade técnica, pareceres estruturais, regularizações e orientações para reformas seguras com ART.',
    image: './media/reel-consultoria.webp',
    category: 'Responsabilidade Técnica',
    spec: 'Laudo · Parecer · CREA-ES',
  },
];

export interface TrajectoryLeg {
  step: string;
  phase: string;
  title: string;
  body: string;
  metric: string;
}

export const trajectory = {
  eyebrow: 'Método de trabalho',
  headingBefore: 'Quatro etapas, zero ',
  headingSerif: 'improviso',
  headingAfter: '.',
  subtitle:
    'Um fluxo técnico desenhado para transformar terreno, planta ou necessidade de reforma em execução previsível.',
  legs: [
    {
      step: '01',
      phase: 'Fase 01',
      title: 'Diagnóstico & Viabilidade',
      body: 'Levantamento do terreno ou imóvel, análise de necessidades, condicionantes normativas e definição realista de escopo e investimento.',
      metric: 'Briefing · Estudo Preliminar',
    },
    {
      step: '02',
      phase: 'Fase 02',
      title: 'Projetos & Compatibilização',
      body: 'Desenvolvimento e compatibilização dos projetos estrutural e complementares com detalhamento claro para orçamento e canteiro.',
      metric: 'Pranchas Executivas · ART',
    },
    {
      step: '03',
      phase: 'Fase 03',
      title: 'Acompanhamento & Execução',
      body: 'Suporte técnico na obra, conferência das etapas críticas de estrutura e instalações, e alinhamento contínuo com a equipe executora.',
      metric: 'Controle Técnico · Cronograma',
    },
    {
      step: '04',
      phase: 'Fase 04',
      title: 'Entrega Técnica',
      body: 'Conferência final de conformidade, documentação técnica organizada e segurança patrimonial para uso imediato do imóvel.',
      metric: 'Conformidade · Registro Final',
    },
  ] as TrajectoryLeg[],
};

export interface ServicePillar {
  id: string;
  code: string;
  name: string;
  tag: string;
  summary: string;
  lines: string[];
  cta: string;
  featured?: boolean;
}

export const pillars = {
  eyebrow: 'Serviços',
  headingBefore: 'Engenharia aplicada ao que ',
  headingSerif: 'sustenta',
  headingAfter: ' seu projeto.',
  note: 'Todos os serviços técnicos com emissão de ART · CREA-ES 053434/D.',
  items: [
    {
      id: 'projetos',
      code: '01',
      name: 'Projetos & Compatibilização',
      tag: 'Planejamento técnico',
      summary:
        'Projetos estruturais e complementares integrados para reduzir desperdícios, evitar improvisos e dar base segura ao orçamento.',
      lines: [
        'Projeto estrutural em concreto armado e dimensionamento otimizado',
        'Projetos hidrossanitário e elétrico compatibilizados com a arquitetura',
        'Detalhamento executivo claro para leitura rápida no canteiro',
        'Emissão de ART e documentação para aprovação municipal',
      ],
      cta: 'Orçar projetos',
    },
    {
      id: 'obras',
      code: '02',
      name: 'Acompanhamento & Execução de Obras',
      tag: 'Mais procurado',
      summary:
        'Presença técnica nas etapas decisivas da obra residencial ou comercial, garantindo fidelidade ao projeto e controle de qualidade.',
      lines: [
        'Planejamento físico-financeiro e sequência executiva de canteiro',
        'Vistorias técnicas em fundação, ferragem, concretagem e instalações',
        'Suporte direto para reformas residenciais e comerciais',
        'Relatórios objetivos de avanço e tomada de decisão rápida',
      ],
      cta: 'Conversar sobre minha obra',
      featured: true,
    },
    {
      id: 'consultoria',
      code: '03',
      name: 'Consultoria Técnica & Regularização',
      tag: 'Segurança normativa',
      summary:
        'Apoio especializado para validar reformas, diagnosticar patologias construtivas e regularizar imóveis com respaldo técnico.',
      lines: [
        'Plano de reforma com ART conforme ABNT NBR 16280',
        'Estudo de viabilidade técnica antes da compra de terreno ou imóvel',
        'Vistorias cautelares, pareceres técnicos e diagnóstico de patologias',
        'Atendimento presencial em Nova Venécia - ES e consultoria online',
      ],
      cta: 'Solicitar consultoria',
    },
  ] as ServicePillar[],
};

export const about = {
  eyebrow: 'Responsável técnico',
  headingBefore: 'Engenharia com presença, critério e ',
  headingSerif: 'responsabilidade',
  headingAfter: '.',
  quote:
    'Boa engenharia não aparece apenas no projeto pronto — ela aparece na tranquilidade de quem constrói sem surpresas no canteiro.',
  bio: [
    'Eduardo Seibel é Engenheiro Civil registrado no CREA-ES (053434/D) e fundador da Seibel Engenharia — Projetos e Consultoria, com atuação sediada em Nova Venécia - ES e atendimento a clientes residenciais e comerciais em toda a região.',
    'Com foco na união entre cálculo criterioso, compatibilização prática e comunicação direta com o cliente, cada trabalho é conduzido para equilibrar segurança estrutural, economia inteligente de materiais e fluidez na execução.',
  ],
  credentials: [
    {label: 'Registro profissional', value: 'CREA-ES 053434/D'},
    {label: 'Atuação presencial', value: 'Nova Venécia - ES e região'},
    {label: 'Projetos & consultoria', value: 'Online para todo o ES e Brasil'},
    {label: 'Especialidades', value: 'Residencial, Comercial & Reformas'},
  ],
  portrait: {
    // Substituir por foto de estúdio do Eng. Eduardo Seibel em public/media/ (ver docs/prompts-fotos.md).
    src: './media/eduardo-placeholder.svg',
    alt: 'Seibel Engenharia — Engenheiro Civil Eduardo Seibel, CREA-ES 053434/D',
    isPlaceholder: true,
    note: 'Eng. Civil Eduardo Seibel · CREA-ES 053434/D · Nova Venécia - ES',
  },
  testimonials: [
    {
      author: 'Guilherme Bom',
      context: 'Cliente · Depoimento público via Instagram (@eduardoseibel.eng)',
      quote: 'Já foram dois projetos com a Seibel Engenharia. Gratidão por esse profissional!',
    },
  ],
};

export interface FaqItem {
  id: string;
  code: string;
  question: string;
  answer: string;
}

export const faqSection = {
  eyebrow: 'Dúvidas técnicas',
  headingBefore: 'Perguntas frequentes antes de ',
  headingSerif: 'construir',
  headingAfter: '.',
  subtitle:
    'Respostas diretas sobre responsabilidade técnica, projetos complementares, reformas e como funciona o atendimento.',
  items: [
    {
      id: 'art-crea',
      code: '01',
      question: 'Todo projeto ou reforma precisa de Engenheiro Civil e emissão de ART?',
      answer:
        'Sim. A Anotação de Responsabilidade Técnica (ART), registrada junto ao CREA-ES, formaliza quem responde tecnicamente pela segurança estrutural, instalações e conformidade normativa da construção ou reforma — inclusive em reformas de imóveis comerciais e condomínios (NBR 16280).',
    },
    {
      id: 'complementares',
      code: '02',
      question: 'Por que investir em projetos complementares e compatibilização antes da obra?',
      answer:
        'Projetos estrutural, elétrico e hidrossanitário compatibilizados evitam quebrar paredes recém-levantadas, reduzem sobras de aço e concreto e permitem orçar materiais e mão de obra com muito mais precisão antes de iniciar o canteiro.',
    },
    {
      id: 'acompanhamento',
      code: '03',
      question: 'Qual a diferença entre contratar apenas os projetos e contratar acompanhamento de obra?',
      answer:
        'No escopo de projetos, entregamos todas as pranchas executivas, memoriais e ARTs para execução. No acompanhamento técnico, o engenheiro visita a obra em etapas-chave (locação, fundações, armaduras, concretagens e instalações) para validar se o que está sendo executado segue fielmente o projeto.',
    },
    {
      id: 'presencial-online',
      code: '04',
      question: 'Vocês atendem apenas em Nova Venécia - ES ou também em outras cidades?',
      answer:
        'O atendimento presencial para vistorias e acompanhamento de obras cobre Nova Venécia - ES e municípios da região norte do Espírito Santo. Já o desenvolvimento de projetos técnicos e consultorias de compatibilização pode ser feito 100% online para todo o ES e Brasil.',
    },
    {
      id: 'reformas',
      code: '05',
      question: 'A Seibel Engenharia atua em reformas comerciais e residenciais?',
      answer:
        'Sim. Atendemos desde adequações de pontos comerciais, salas e galpões até reformas residenciais que envolvam remoção de paredes, reforços estruturais, ampliação de pavimentos ou atualização completa de instalações.',
    },
    {
      id: 'orcamento',
      code: '06',
      question: 'Quais informações ajudam a agilizar o orçamento do meu projeto?',
      answer:
        'Basta informar a cidade da obra, se trata de construção nova, reforma ou consultoria, a área aproximada em m² (se já souber) e se já existe projeto arquitetônico ou levantamento do terreno. Com isso, montamos uma proposta técnica clara e sem compromisso.',
    },
  ] as FaqItem[],
};

export const quoteSection = {
  eyebrow: 'Orçamento & contato',
  headingBefore: 'Vamos tirar seu projeto do ',
  headingSerif: 'papel',
  headingAfter: '.',
  body: 'Compartilhe os dados iniciais do seu empreendimento ou reforma. Montamos uma mensagem técnica estruturada para iniciar seu atendimento direto pelo WhatsApp com o Eng. Eduardo Seibel.',
  disclaimer:
    'Sem compromisso inicial. O pré-orçamento organiza as informações essenciais para agilizar a análise técnica do seu projeto.',
  projectTypes: [
    'Residencial Novo',
    'Reforma Comercial',
    'Reforma Residencial',
    'Projetos Complementares',
    'Consultoria Técnica / Laudo',
  ],
  responseNote: 'Atendimento direto com o Eng. Eduardo Seibel · CREA-ES 053434/D.',
};
