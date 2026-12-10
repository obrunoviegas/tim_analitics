// Dados fictícios para a simulação da plataforma Sala de Guerra.
// Veículos, perfis, pessoas e fatos são inventados. Os municípios são reais
// apenas para posicionar os pinos no mapa de Minas Gerais.

export const PRODUCT_NAME = 'Sala de Guerra';
export const CLIENT_NAME = 'Secretaria de Estado (cliente fictício)';

export type Sentiment = 'pos' | 'neu' | 'neg';
export type Severity = 'S1' | 'S2' | 'S3' | 'S4';
export type SourceType = 'imprensa' | 'rede';

export interface City {
  name: string;
  lat: number;
  lon: number;
  region: string;
}

export const CITIES: City[] = [
  { name: 'Belo Horizonte', lat: -19.92, lon: -43.94, region: 'Central' },
  { name: 'Contagem', lat: -19.93, lon: -44.05, region: 'Central' },
  { name: 'Betim', lat: -19.97, lon: -44.2, region: 'Central' },
  { name: 'Sete Lagoas', lat: -19.46, lon: -44.25, region: 'Central' },
  { name: 'Ouro Preto', lat: -20.38, lon: -43.5, region: 'Central' },
  { name: 'Conselheiro Lafaiete', lat: -20.66, lon: -43.79, region: 'Central' },
  { name: 'Itabira', lat: -19.62, lon: -43.23, region: 'Central' },
  { name: 'Uberlândia', lat: -18.92, lon: -48.28, region: 'Triângulo' },
  { name: 'Uberaba', lat: -19.75, lon: -47.93, region: 'Triângulo' },
  { name: 'Araguari', lat: -18.65, lon: -48.19, region: 'Triângulo' },
  { name: 'Araxá', lat: -19.59, lon: -46.94, region: 'Alto Paranaíba' },
  { name: 'Patos de Minas', lat: -18.58, lon: -46.52, region: 'Alto Paranaíba' },
  { name: 'Juiz de Fora', lat: -21.76, lon: -43.35, region: 'Zona da Mata' },
  { name: 'Barbacena', lat: -21.22, lon: -43.77, region: 'Campo das Vertentes' },
  { name: 'Montes Claros', lat: -16.73, lon: -43.86, region: 'Norte' },
  { name: 'Janaúba', lat: -15.8, lon: -43.31, region: 'Norte' },
  { name: 'Januária', lat: -15.49, lon: -44.36, region: 'Norte' },
  { name: 'Governador Valadares', lat: -18.85, lon: -41.95, region: 'Rio Doce' },
  { name: 'Ipatinga', lat: -19.47, lon: -42.54, region: 'Vale do Aço' },
  { name: 'Teófilo Otoni', lat: -17.86, lon: -41.51, region: 'Mucuri' },
  { name: 'Almenara', lat: -16.18, lon: -40.69, region: 'Jequitinhonha' },
  { name: 'Diamantina', lat: -18.24, lon: -43.6, region: 'Jequitinhonha' },
  { name: 'Divinópolis', lat: -20.14, lon: -44.89, region: 'Oeste' },
  { name: 'Poços de Caldas', lat: -21.79, lon: -46.56, region: 'Sul' },
  { name: 'Pouso Alegre', lat: -22.23, lon: -45.94, region: 'Sul' },
  { name: 'Varginha', lat: -21.55, lon: -45.43, region: 'Sul' },
  { name: 'Lavras', lat: -21.24, lon: -45.0, region: 'Sul' },
  { name: 'Passos', lat: -20.72, lon: -46.61, region: 'Sul' },
  { name: 'Paracatu', lat: -17.22, lon: -46.87, region: 'Noroeste' },
  { name: 'Unaí', lat: -16.36, lon: -46.9, region: 'Noroeste' },
];

// Contorno aproximado de Minas Gerais (longitude, latitude).
export const MG_OUTLINE: [number, number][] = [
  [-50.95, -19.55], [-50.4, -19.2], [-49.9, -18.75], [-49.2, -18.55], [-48.6, -18.35],
  [-47.95, -18.05], [-47.45, -17.5], [-47.3, -16.9], [-47.45, -16.2], [-46.9, -15.6],
  [-46.3, -15.05], [-45.9, -14.75], [-45.4, -14.45], [-44.9, -14.25], [-44.3, -14.25],
  [-43.8, -14.6], [-43.2, -14.75], [-42.6, -14.95], [-42.1, -15.25], [-41.6, -15.5],
  [-41.0, -15.7], [-40.4, -15.85], [-40.0, -16.2], [-39.95, -16.7], [-40.25, -17.3],
  [-40.55, -17.9], [-40.85, -18.4], [-41.05, -19.0], [-41.0, -19.6], [-41.3, -20.2],
  [-41.75, -20.7], [-42.05, -21.1], [-42.3, -21.5], [-42.7, -21.95], [-43.3, -22.05],
  [-43.9, -22.3], [-44.4, -22.55], [-44.8, -22.75], [-45.35, -22.75], [-45.8, -22.9],
  [-46.3, -22.75], [-46.6, -22.4], [-46.65, -21.9], [-46.6, -21.4], [-47.0, -20.85],
  [-47.35, -20.55], [-47.8, -20.25], [-48.4, -20.1], [-49.0, -20.05], [-49.6, -20.1],
  [-50.2, -19.95], [-50.8, -19.9], [-51.05, -19.75],
];

export interface Theme {
  id: string;
  name: string;
  sensitivity: number; // 1 a 5
}

export const THEMES: Theme[] = [
  { id: 'saude', name: 'Saúde', sensitivity: 5 },
  { id: 'seguranca', name: 'Segurança', sensitivity: 5 },
  { id: 'estradas', name: 'Obras e estradas', sensitivity: 4 },
  { id: 'educacao', name: 'Educação', sensitivity: 4 },
  { id: 'agro', name: 'Agricultura', sensitivity: 2 },
  { id: 'ambiente', name: 'Meio ambiente', sensitivity: 3 },
  { id: 'economia', name: 'Economia e emprego', sensitivity: 3 },
  { id: 'social', name: 'Assistência social', sensitivity: 3 },
];

export const themeName = (id: string) => THEMES.find((t) => t.id === id)?.name ?? id;

export interface Source {
  name: string;
  type: SourceType;
  network?: string;
  weight: number; // 1 a 5
}

export const PRESS: Source[] = [
  { name: 'Gazeta Alterosa', type: 'imprensa', weight: 5 },
  { name: 'Portal Serra Azul', type: 'imprensa', weight: 4 },
  { name: 'Diário Cerrado Mineiro', type: 'imprensa', weight: 3 },
  { name: 'Correio do Sertão Gerais', type: 'imprensa', weight: 3 },
  { name: 'TV Vale Verde', type: 'imprensa', weight: 4 },
  { name: 'Folha da Mantiqueira', type: 'imprensa', weight: 3 },
  { name: 'Rádio Planalto 98', type: 'imprensa', weight: 2 },
  { name: 'Jornal Pé de Serra', type: 'imprensa', weight: 2 },
];

export const NETWORKS = ['Instagram', 'X', 'Facebook', 'TikTok', 'YouTube'];

const HANDLES = [
  'morador_centro', 'vozdobairro', 'mae_de_tres', 'ciclista_mg', 'professora.ana.f',
  'produtor_do_cerrado', 'motorista_app', 'estudante_ufx', 'comerciante_local',
  'canal_noticias_reg', 'olhar_cidadao', 'tio_do_churrasco', 'enfermeira_plantao',
];

type Tpl = { theme: string; s: Sentiment; title: string; text: string };

const TEMPLATES: Tpl[] = [
  { theme: 'saude', s: 'neg', title: 'Fila em UPA de {c} passa de seis horas', text: 'Pacientes relatam espera longa e falta de pediatra no plantão noturno em {c}.' },
  { theme: 'saude', s: 'neg', title: 'Falta de remédio em farmácia regional de {c}', text: 'Moradores de {c} dizem que não encontram medicamentos de uso contínuo há duas semanas.' },
  { theme: 'saude', s: 'pos', title: 'Novo hospital regional começa a atender em {c}', text: 'Unidade em {c} abre 120 leitos e deve reduzir transferências para a capital.' },
  { theme: 'saude', s: 'neu', title: 'Campanha de vacinação chega a {c}', text: 'Postos de {c} terão horário estendido no fim de semana.' },
  { theme: 'seguranca', s: 'neg', title: 'Moradores de {c} cobram mais policiamento', text: 'Série de furtos no centro de {c} preocupa comerciantes.' },
  { theme: 'seguranca', s: 'pos', title: 'Índice de roubos cai em {c} no trimestre', text: 'Dados divulgados hoje mostram queda de 18% nos roubos em {c}.' },
  { theme: 'estradas', s: 'neg', title: 'Buracos na rodovia que liga {c} à região geram reclamações', text: 'Motoristas registram pneus furados e pedem operação tapa-buraco perto de {c}.' },
  { theme: 'estradas', s: 'neg', title: 'Obra de ponte em {c} está parada, dizem moradores', text: 'Canteiro em {c} sem operários há três semanas, segundo vizinhos.' },
  { theme: 'estradas', s: 'pos', title: 'Trecho recuperado da rodovia é entregue em {c}', text: 'Recuperação de 42 km beneficia o escoamento da produção de {c}.' },
  { theme: 'educacao', s: 'neg', title: 'Escola estadual de {c} sem merenda, denunciam pais', text: 'Pais de alunos de {c} publicaram fotos de refeitório vazio.' },
  { theme: 'educacao', s: 'pos', title: 'Alunos de {c} ganham laboratório de robótica', text: 'Escola em {c} recebe equipamentos e formação de professores.' },
  { theme: 'agro', s: 'pos', title: 'Produtores de {c} batem recorde de safra de café', text: 'Cooperativa de {c} projeta crescimento de 12% na exportação.' },
  { theme: 'agro', s: 'neu', title: 'Feira de agricultura familiar movimenta {c}', text: 'Evento em {c} reúne 80 expositores neste fim de semana.' },
  { theme: 'ambiente', s: 'neg', title: 'Queimada atinge área de preservação perto de {c}', text: 'Fumaça encobre bairros de {c}; brigadistas atuam no local.' },
  { theme: 'ambiente', s: 'pos', title: 'Programa de nascentes recupera 300 hectares em {c}', text: 'Produtores de {c} aderem a recuperação de matas ciliares.' },
  { theme: 'economia', s: 'pos', title: 'Nova fábrica em {c} deve gerar 900 empregos', text: 'Investimento privado em {c} recebeu apoio do programa estadual de atração.' },
  { theme: 'economia', s: 'neg', title: 'Comerciantes de {c} reclamam de demora em licença', text: 'Empresários de {c} dizem esperar meses por alvarás estaduais.' },
  { theme: 'social', s: 'neg', title: 'Atraso no benefício estadual preocupa famílias de {c}', text: 'Beneficiários de {c} relatam pagamento fora do prazo.' },
  { theme: 'social', s: 'pos', title: 'Restaurante popular é inaugurado em {c}', text: 'Unidade em {c} vai servir 1.500 refeições por dia.' },
];

const SOCIAL: Record<string, Partial<Record<Sentiment, string[]>>> = {
  saude: {
    neg: ['Alguém mais esperando horas na UPA de {c}? Absurdo.', 'Três farmácias em {c} e nenhuma tem o remédio da minha mãe'],
    pos: ['Que orgulho ver o hospital novo funcionando em {c}!', 'Fui atendida rapidinho no posto de {c} hoje, parabéns à equipe'],
    neu: ['Alguém sabe até que horas o posto de vacinação abre em {c}?'],
  },
  seguranca: {
    neg: ['Mais um assalto no centro de {c} hoje', 'Cadê a polícia no bairro? {c} tá largado'],
    pos: ['Viatura nova rodando no meu bairro em {c}, sensação de segurança outra'],
  },
  estradas: {
    neg: ['Estrada perto de {c} tá impossível, ninguém faz nada', 'Furei dois pneus na rodovia de {c} essa semana'],
    pos: ['Finalmente arrumaram a estrada de {c}, ficou ótima'],
  },
  educacao: {
    neg: ['Cadê a merenda das crianças em {c}???'],
    pos: ['Meu filho amou o laboratório de robótica da escola em {c}'],
    neu: ['Como faço pra me inscrever no programa do estado em {c}?'],
  },
  agro: { pos: ['Café de {c} batendo recorde, nossa região produz!'], neu: ['Vai ter feira em {c} no domingo?'] },
  ambiente: { neg: ['Fumaça em {c} desde cedo, que situação'], pos: ['Nascente do sítio voltou a correr aqui em {c}'] },
  economia: { neg: ['Esperando alvará há 5 meses em {c}, assim não dá'], pos: ['Fábrica nova em {c} contratando, meu irmão já foi chamado!'] },
  social: { neg: ['Benefício atrasou de novo em {c}'], pos: ['Restaurante popular de {c} salvou meu almoço hoje'], neu: ['Como faço pra me inscrever no programa do estado em {c}?'] },
};

export interface Mention {
  id: string;
  at: number;
  source: Source;
  author?: string;
  title: string;
  text: string;
  url: string;
  city: string;
  theme: string;
  sentiment: Sentiment;
  confidence: number;
  reach: number;
  relevance: number; // 0 a 100
  status: 'nova' | 'triada' | 'descartada' | 'caso' | 'positiva';
  caseId?: string;
  corrected?: boolean;
  question?: boolean;
}

export interface Fact {
  id: string;
  type: 'Investimento' | 'Resultado' | 'Obra' | 'Programa' | 'Quem produz';
  title: string;
  value: string;
  city: string;
  theme: string;
  source: string;
  date: string;
}

export const FACTS: Fact[] = [
  { id: 'f1', type: 'Investimento', title: 'Hospital regional', value: 'R$ 210 milhões, 120 leitos', city: 'Montes Claros', theme: 'saude', source: 'Portal da transparência (fictício), contrato 044/2026', date: '2026-11-18' },
  { id: 'f2', type: 'Resultado', title: 'Tempo médio de espera nas UPAs estaduais', value: 'Caiu de 4h10 para 2h35 em 12 meses', city: 'Belo Horizonte', theme: 'saude', source: 'Boletim da Secretaria (fictício), nov/2026', date: '2026-11-30' },
  { id: 'f3', type: 'Programa', title: 'Farmácia em Casa', value: '48 mil entregas de remédios em novembro', city: 'Juiz de Fora', theme: 'saude', source: 'Relatório mensal do programa (fictício)', date: '2026-12-02' },
  { id: 'f4', type: 'Obra', title: 'Recuperação de rodovias', value: '1.240 km recuperados em 2026', city: 'Governador Valadares', theme: 'estradas', source: 'Painel de obras (fictício)', date: '2026-12-01' },
  { id: 'f5', type: 'Obra', title: 'Ponte do Ribeirão Claro', value: '78% concluída, entrega prevista para mar/2027', city: 'Teófilo Otoni', theme: 'estradas', source: 'Medição 11/2026 (fictícia)', date: '2026-12-05' },
  { id: 'f6', type: 'Resultado', title: 'Roubos no estado', value: 'Queda de 21% em 2026', city: 'Belo Horizonte', theme: 'seguranca', source: 'Anuário de segurança (fictício)', date: '2026-12-03' },
  { id: 'f7', type: 'Investimento', title: 'Novas viaturas', value: '650 viaturas entregues a 210 municípios', city: 'Uberlândia', theme: 'seguranca', source: 'Termo de entrega (fictício)', date: '2026-10-21' },
  { id: 'f8', type: 'Programa', title: 'Merenda mais forte', value: 'Repasse por aluno aumentou 30%', city: 'Contagem', theme: 'educacao', source: 'Resolução 12/2026 (fictícia)', date: '2026-08-10' },
  { id: 'f9', type: 'Investimento', title: 'Laboratórios de robótica', value: '420 escolas atendidas', city: 'Ipatinga', theme: 'educacao', source: 'Programa Escola Conectada (fictício)', date: '2026-11-11' },
  { id: 'f10', type: 'Quem produz', title: 'Cooperativa Café das Serras', value: 'Exportação cresceu 12% com apoio técnico estadual', city: 'Varginha', theme: 'agro', source: 'Entrevista gravada, episódio 6 do programa', date: '2026-11-25' },
  { id: 'f11', type: 'Resultado', title: 'Nascentes recuperadas', value: '3.100 nascentes protegidas em 2026', city: 'Diamantina', theme: 'ambiente', source: 'Relatório ambiental (fictício)', date: '2026-11-29' },
  { id: 'f12', type: 'Investimento', title: 'Atração de indústrias', value: 'R$ 4,2 bilhões em novos investimentos e 9 mil empregos', city: 'Betim', theme: 'economia', source: 'Agência de desenvolvimento (fictícia)', date: '2026-12-04' },
  { id: 'f13', type: 'Programa', title: 'Restaurantes populares', value: '38 unidades, 52 mil refeições por dia', city: 'Ribeirão das Neves', theme: 'social', source: 'Relatório social (fictício)', date: '2026-11-15' },
  { id: 'f14', type: 'Quem produz', title: 'Dona Lúcia, queijeira artesanal', value: 'Selo de origem e venda para 3 estados', city: 'Araxá', theme: 'agro', source: 'Entrevista gravada, episódio 5 do programa', date: '2026-11-18' },
];

// Gerador pseudoaleatório com semente, para a carga inicial ser estável.
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

let counter = 0;
export const uid = (p: string) => `${p}${Date.now().toString(36)}${(counter++).toString(36)}`;

const pick = <T,>(r: () => number, arr: T[]) => arr[Math.floor(r() * arr.length)];

export function makeMention(
  r: () => number,
  at: number,
  opts: { theme?: string; city?: string; sentiment?: Sentiment; forceSocial?: boolean } = {},
): Mention {
  const social = opts.forceSocial ?? r() < 0.45;
  const city = opts.city ?? pick(r, CITIES).name;
  let pool = TEMPLATES.filter(
    (t) => (!opts.theme || t.theme === opts.theme) && (!opts.sentiment || t.s === opts.sentiment),
  );
  if (!pool.length) pool = TEMPLATES;
  const tpl = pick(r, pool);
  const fill = (s: string) => s.replaceAll('{c}', city);
  if (social) {
    const net = pick(r, NETWORKS);
    const byTheme = SOCIAL[tpl.theme] ?? {};
    let sentiment: Sentiment = opts.sentiment ?? tpl.s;
    if (!byTheme[sentiment]) sentiment = byTheme.neg ? 'neg' : 'pos';
    const bank = byTheme[sentiment]!;
    const text = fill(pick(r, bank));
    const reach = Math.round(200 + r() * (r() < 0.1 ? 90000 : 8000));
    const author = '@' + pick(r, HANDLES) + Math.floor(r() * 90 + 10);
    return {
      id: uid('m'),
      at,
      source: { name: net, type: 'rede', network: net, weight: 2 },
      author,
      title: text,
      text,
      url: `https://exemplo.invalid/${net.toLowerCase()}/${Math.floor(r() * 1e8)}`,
      city,
      theme: tpl.theme,
      sentiment,
      confidence: 0.7 + r() * 0.29,
      reach,
      relevance: Math.min(100, Math.round(20 + Math.log10(reach) * 14 + (sentiment === 'neg' ? 10 : 0))),
      status: 'nova',
      question: sentiment === 'neu' && text.includes('?'),
    };
  }
  const src = pick(r, PRESS);
  const reach = Math.round(src.weight * (8000 + r() * 40000));
  return {
    id: uid('m'),
    at,
    source: src,
    title: fill(tpl.title),
    text: fill(tpl.text),
    url: `https://exemplo.invalid/noticia/${Math.floor(r() * 1e8)}`,
    city,
    theme: tpl.theme,
    sentiment: opts.sentiment ?? tpl.s,
    confidence: 0.75 + r() * 0.24,
    reach,
    relevance: Math.min(100, Math.round(src.weight * 14 + r() * 25 + (tpl.s === 'neg' ? 10 : 0))),
    status: 'nova',
  };
}

export const COMMENT_LIBRARY = [
  { id: 'r1', when: 'Dúvida sobre horário de vacinação', text: 'Olá! Os horários de todos os postos estão em saude.exemplo.invalid/vacina. Qualquer dúvida, ligue 136 (fictício).' },
  { id: 'r2', when: 'Dúvida sobre inscrição em programa', text: 'Oi! A inscrição é feita em servicos.exemplo.invalid. Se precisar de ajuda, procure o CRAS da sua cidade.' },
  { id: 'r3', when: 'Dúvida sobre eventos e feiras', text: 'Olá! A agenda completa está em agenda.exemplo.invalid. Esperamos você!' },
];

export const TEAM = [
  { name: 'Leonardo Simonini', roles: ['Coordenação editorial', 'Jornalista'] },
  { name: 'Tiago Pinheiro', roles: ['Analista de monitoramento', 'Jornalista', 'Social media'] },
  { name: 'Aprovador do cliente', roles: ['Aprovador do cliente'] },
];
