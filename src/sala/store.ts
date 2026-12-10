// Estado da simulação: guarda menções, casos, peças e postagens em memória,
// gera novas menções em intervalos e roda o agendador de postagens.
import { useSyncExternalStore } from 'react';
import {
  CITIES, COMMENT_LIBRARY, FACTS, THEMES, makeMention, rng, themeName, uid,
  type Fact, type Mention, type Sentiment, type Severity,
} from './data';

export type Role = 'Coordenação editorial' | 'Jornalista' | 'Social media' | 'Aprovador do cliente';
export const ROLES: Role[] = ['Coordenação editorial', 'Jornalista', 'Social media', 'Aprovador do cliente'];

export type CaseState =
  | 'Novo' | 'Em análise' | 'Minuta' | 'Checagem' | 'Aprovação do cliente'
  | 'Pronto para publicar' | 'Publicado' | 'Encerrado';

export interface HistoryItem { at: number; who: string; what: string }

export interface Case {
  id: string;
  code: string;
  title: string;
  theme: string;
  city: string;
  mentionIds: string[];
  severity: Severity;
  state: CaseState;
  owner: string;
  createdAt: number;
  deadline: number;
  draft?: { text: string; factIds: string[]; checked: Record<string, boolean>; version: number };
  history: HistoryItem[];
  publishedAt?: number;
}

export type Channel = 'Instagram' | 'Facebook' | 'X' | 'LinkedIn' | 'WhatsApp' | 'Nota à imprensa';
export type Level = 'A0' | 'A1' | 'A2' | 'A3';
export type PieceStatus = 'Rascunho' | 'Em revisão' | 'Aprovado' | 'Agendado' | 'Postado' | 'Falhou';

export interface Piece {
  id: string;
  origin: string;
  factId?: string;
  caseId?: string;
  channel: Channel;
  level: Level;
  text: string;
  card?: { kicker: string; headline: string; value: string; city: string };
  status: PieceStatus;
  scheduledAt?: number;
  postedAt?: number;
  approvedBy?: string;
  metrics?: { reach: number; likes: number; comments: number; shares: number };
  attempts: number;
}

export interface AutoReply { id: string; at: number; author: string; comment: string; reply?: string; routed?: boolean }

export interface AuditItem { at: number; who: string; what: string }

export interface State {
  now: number;
  mentions: Mention[];
  cases: Case[];
  facts: Fact[];
  pieces: Piece[];
  replies: AutoReply[];
  audit: AuditItem[];
  role: Role;
  running: boolean;
  speed: number; // menções por minuto
  paused: boolean; // pausa geral das postagens
  discreet: boolean;
  levels: Record<string, Level>;
  toasts: { id: string; text: string; sev: Severity }[];
  seq: number;
}

const HOUR = 3600_000;
const MIN = 60_000;

function seed(): State {
  const r = rng(20261210);
  const now = Date.now();
  const mentions: Mention[] = [];
  for (let i = 0; i < 260; i++) {
    const at = now - Math.floor(r() * 24 * HOUR);
    const m = makeMention(r, at);
    m.status = at < now - 2 * HOUR ? (m.sentiment === 'pos' && r() < 0.4 ? 'positiva' : 'triada') : 'nova';
    mentions.push(m);
  }
  mentions.sort((a, b) => b.at - a.at);

  const negs = mentions.filter((m) => m.sentiment === 'neg' && m.source.type === 'imprensa');
  const mk = (m: Mention, state: CaseState, sev: Severity, hoursAgo: number, code: number): Case => {
    m.status = 'caso';
    const c: Case = {
      id: uid('c'),
      code: `C-${String(code).padStart(4, '0')}`,
      title: m.title,
      theme: m.theme,
      city: m.city,
      mentionIds: [m.id],
      severity: sev,
      state,
      owner: 'Tiago Pinheiro',
      createdAt: now - hoursAgo * HOUR,
      deadline: now - hoursAgo * HOUR + 24 * HOUR,
      history: [{ at: now - hoursAgo * HOUR, who: 'Sistema', what: 'Caso aberto a partir de alerta' }],
    };
    m.caseId = c.id;
    if (state !== 'Novo' && state !== 'Em análise') {
      c.draft = buildDraft(c, [m]);
      c.history.push({ at: now - (hoursAgo - 1) * HOUR, who: 'IA', what: 'Minuta gerada (versão 1)' });
    }
    if (state === 'Aprovação do cliente' && c.draft) {
      c.draft.factIds.forEach((f) => (c.draft!.checked[f] = true));
      c.history.push({ at: now - (hoursAgo - 2) * HOUR, who: 'Leonardo Simonini', what: 'Fatos conferidos; enviado ao cliente' });
    }
    if (state === 'Encerrado') {
      c.publishedAt = now - (hoursAgo - 5) * HOUR;
      c.history.push({ at: c.publishedAt, who: 'Agendador', what: 'Resposta postada no Instagram e Facebook' });
      c.history.push({ at: c.publishedAt + 3 * HOUR, who: 'Leonardo Simonini', what: 'Caso encerrado: repercussão estabilizada' });
    }
    return c;
  };
  const cases = [
    mk(negs[0], 'Em análise', 'S2', 3, 41),
    mk(negs[1], 'Minuta', 'S2', 6, 40),
    mk(negs[2], 'Aprovação do cliente', 'S3', 14, 39),
    mk(negs[3], 'Encerrado', 'S3', 20, 38),
  ];

  const pieces: Piece[] = [];
  const addFromFact = (f: Fact, offsetMin: number, status: PieceStatus) => {
    for (const p of buildPackage(f, 'A2')) {
      p.status = status;
      p.scheduledAt = now + offsetMin * MIN;
      if (status === 'Postado') {
        p.postedAt = p.scheduledAt;
        p.metrics = { reach: Math.round(4000 + r() * 30000), likes: Math.round(200 + r() * 2500), comments: Math.round(10 + r() * 200), shares: Math.round(5 + r() * 400) };
      }
      if (status !== 'Rascunho' && status !== 'Em revisão') p.approvedBy = 'Modelo aprovado: card de resultado';
      pieces.push(p);
    }
  };
  addFromFact(FACTS[3], -300, 'Postado');
  addFromFact(FACTS[5], -120, 'Postado');
  addFromFact(FACTS[0], 2, 'Agendado');
  addFromFact(FACTS[9], 90, 'Agendado');
  addFromFact(FACTS[11], 240, 'Em revisão');

  return {
    now,
    mentions,
    cases,
    facts: FACTS.slice(),
    pieces,
    replies: [],
    audit: [{ at: now, who: 'Sistema', what: 'Simulação iniciada com dados fictícios' }],
    role: 'Coordenação editorial',
    running: true,
    speed: 12,
    paused: false,
    discreet: false,
    levels: { 'Resposta a caso': 'A1', 'Card de resultado': 'A2', 'Card de obra entregue': 'A2', 'Nota à imprensa': 'A0', 'Resposta a comentário': 'A3' },
    toasts: [],
    seq: 42,
  };
}

// ── Helpers de domínio ───────────────────────────────────────

export function factsFor(theme: string, city?: string, facts: Fact[] = FACTS) {
  const same = facts.filter((f) => f.theme === theme);
  return same.sort((a, b) => Number(b.city === city) - Number(a.city === city)).slice(0, 3);
}

export function buildDraft(c: Pick<Case, 'theme' | 'city' | 'title'>, ms: Mention[], facts: Fact[] = FACTS) {
  const fs = factsFor(c.theme, c.city, facts);
  const lines = fs.map((f, i) => `• ${f.title}: ${f.value} [fato ${i + 1}]`).join('\n');
  const origem = ms[0]?.source.name ?? 'imprensa';
  const text =
    `Sobre a publicação de ${origem} a respeito de "${c.title}", a Secretaria informa:\n\n` +
    `A situação relatada em ${c.city} já está sendo acompanhada pela equipe regional, que esteve no local hoje.\n\n` +
    `${lines || '• [a confirmar] incluir dado oficial sobre o tema'}\n\n` +
    `A Secretaria segue à disposição para mais informações e vai divulgar a atualização assim que houver.`;
  return { text, factIds: fs.map((f) => f.id), checked: {} as Record<string, boolean>, version: 1 };
}

export function buildPackage(f: Fact, level: Level, caseId?: string): Piece[] {
  const card = { kicker: f.type.toUpperCase(), headline: f.title, value: f.value, city: f.city };
  const base = { origin: caseId ? 'Caso' : `Fato: ${f.title}`, factId: f.id, caseId, level, status: 'Rascunho' as PieceStatus, attempts: 0 };
  return [
    { ...base, id: uid('p'), channel: 'Instagram', card, text: `${f.title} em ${f.city}: ${f.value}. É Minas avançando. #ResultadoQueSeVê\n\nFonte: ${f.source}` },
    { ...base, id: uid('p'), channel: 'Facebook', card, text: `${f.title}\n\n${f.value}, em ${f.city}. Acompanhe esse e outros resultados no programa desta semana.\n\nFonte: ${f.source}` },
    { ...base, id: uid('p'), channel: 'X', text: `${f.title} em ${f.city}: ${f.value}. Fonte: ${f.source}` },
  ];
}

export function severityFor(m: Mention): Severity | null {
  if (m.sentiment !== 'neg') return null;
  const sens = THEMES.find((t) => t.id === m.theme)?.sensitivity ?? 3;
  const score = m.relevance + sens * 6;
  if (score >= 95) return 'S1';
  if (score >= 82) return 'S2';
  if (score >= 70) return 'S3';
  return 'S4';
}

export interface RiskSignal { label: string; value: number; detail: string }
export interface Risk { key: string; label: string; value: number; trend: 'sobe' | 'estável' | 'cai'; signals: RiskSignal[]; count: number }

export function computeRisk(mentions: Mention[], now: number, by: 'theme' | 'city'): Risk[] {
  const keys = by === 'theme' ? THEMES.map((t) => t.id) : CITIES.map((c) => c.name);
  const out: Risk[] = [];
  for (const key of keys) {
    const all = mentions.filter((m) => (by === 'theme' ? m.theme === key : m.city === key));
    const lastH = all.filter((m) => m.at > now - HOUR);
    const prevH = all.filter((m) => m.at > now - 2 * HOUR && m.at <= now - HOUR);
    const base = all.filter((m) => m.at > now - 24 * HOUR).length / 24;
    const vel = Math.min(1, lastH.length / Math.max(1, base * 3));
    const negShare = lastH.length ? lastH.filter((m) => m.sentiment === 'neg').length / lastH.length : 0;
    const reach = Math.min(1, lastH.reduce((s, m) => s + m.reach, 0) / 200000);
    const sens = by === 'theme' ? (THEMES.find((t) => t.id === key)!.sensitivity / 5) : 0.6;
    const diff = Math.min(1, new Set(lastH.map((m) => (by === 'theme' ? m.city : m.theme))).size / 6);
    const jump = lastH.some((m) => m.source.type === 'imprensa' && m.sentiment === 'neg') &&
      all.some((m) => m.source.type === 'rede' && m.sentiment === 'neg' && m.at > now - 3 * HOUR) ? 1 : 0;
    const value = Math.round(100 * (0.25 * vel + 0.25 * negShare + 0.15 * reach + 0.15 * sens + 0.1 * diff + 0.1 * jump));
    const trend = lastH.length > prevH.length * 1.3 ? 'sobe' : lastH.length < prevH.length * 0.7 ? 'cai' : 'estável';
    out.push({
      key,
      label: by === 'theme' ? themeName(key) : key,
      value,
      trend,
      count: lastH.length,
      signals: [
        { label: 'Velocidade', value: vel, detail: `${lastH.length} menções na última hora (média ${base.toFixed(1)}/h)` },
        { label: 'Sentimento', value: negShare, detail: `${Math.round(negShare * 100)}% negativas na última hora` },
        { label: 'Alcance', value: reach, detail: `${Math.round(lastH.reduce((s, m) => s + m.reach, 0) / 1000)} mil pessoas alcançadas` },
        { label: 'Sensibilidade', value: sens, detail: by === 'theme' ? 'Peso definido pela coordenação' : 'Peso padrão do município' },
        { label: 'Difusão', value: diff, detail: `${new Set(lastH.map((m) => (by === 'theme' ? m.city : m.theme))).size} ${by === 'theme' ? 'municípios' : 'temas'} diferentes` },
        { label: 'Salto de canal', value: jump, detail: jump ? 'Assunto saiu das redes e chegou a portais' : 'Sem salto detectado' },
      ],
    });
  }
  return out.sort((a, b) => b.value - a.value);
}

// ── Store ───────────────────────────────────────────────────

let state: State | null = null;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;
const live = rng(Date.now() % 100000);
let carry = 0;

function get(): State {
  if (!state) state = seed();
  return state;
}

function emit() {
  listeners.forEach((l) => {
    try {
      l();
    } catch {
      listeners.delete(l); // janela do modo sala fechada
    }
  });
}

export function set(fn: (s: State) => Partial<State> | void) {
  const s = get();
  const patch = fn(s);
  state = { ...s, ...(patch || {}) };
  emit();
}

function audit(s: State, who: string, what: string): AuditItem[] {
  return [{ at: Date.now(), who, what }, ...s.audit].slice(0, 300);
}

function toast(s: State, text: string, sev: Severity) {
  const t = { id: uid('t'), text, sev };
  setTimeout(() => set((x) => ({ toasts: x.toasts.filter((y) => y.id !== t.id) })), 7000);
  return [t, ...s.toasts].slice(0, 4);
}

function ingest(s: State, ms: Mention[]): Partial<State> {
  let toasts = s.toasts;
  let au = s.audit;
  for (const m of ms) {
    const sev = severityFor(m);
    if (sev === 'S1' || sev === 'S2') {
      toasts = toast({ ...s, toasts }, `${sev} · ${themeName(m.theme)} · ${m.city}: ${m.title}`, sev);
      au = [{ at: m.at, who: 'Alertas', what: `Alerta ${sev} enviado à coordenação: ${m.title}` }, ...au];
    }
  }
  // Respostas automáticas (nível A3) a dúvidas em contas oficiais.
  let replies = s.replies;
  for (const m of ms) {
    if (m.source.type !== 'rede') continue;
    if (m.question) {
      const lib = m.text.includes('vacina') ? COMMENT_LIBRARY[0] : m.text.includes('feira') ? COMMENT_LIBRARY[2] : COMMENT_LIBRARY[1];
      const blocked = s.paused || s.levels['Resposta a comentário'] !== 'A3';
      replies = [{ id: uid('r'), at: m.at, author: m.author ?? '', comment: m.text, reply: blocked ? undefined : lib.text, routed: blocked }, ...replies].slice(0, 60);
    } else if (m.sentiment === 'neg' && live() < 0.3) {
      replies = [{ id: uid('r'), at: m.at, author: m.author ?? '', comment: m.text, routed: true }, ...replies].slice(0, 60);
    }
  }
  return { mentions: [...ms, ...s.mentions].slice(0, 3000), toasts, audit: au.slice(0, 300), replies };
}

function tick() {
  set((s) => {
    const now = Date.now();
    let patch: Partial<State> = { now };
    if (s.running) {
      carry += (s.speed / 60);
      const n = Math.floor(carry);
      carry -= n;
      if (n > 0) {
        const ms = Array.from({ length: n }, () => makeMention(live, now - Math.floor(live() * 20000)));
        patch = { ...patch, ...ingest(s, ms) };
      }
    }
    // Agendador de postagens.
    if (!s.paused) {
      let changed = false;
      let au = patch.audit ?? s.audit;
      const pieces = s.pieces.map((p) => {
        if (p.status === 'Agendado' && p.scheduledAt && p.scheduledAt <= now) {
          changed = true;
          if (live() < 0.06 && p.attempts < 1) {
            au = [{ at: now, who: 'Agendador', what: `Falha ao postar no ${p.channel}; nova tentativa em 1 min` }, ...au];
            return { ...p, attempts: p.attempts + 1, scheduledAt: now + MIN };
          }
          au = [{ at: now, who: 'Agendador', what: `Postado no ${p.channel}: ${p.card?.headline ?? p.text.slice(0, 50)}` }, ...au];
          return { ...p, status: 'Postado' as PieceStatus, postedAt: now, metrics: { reach: 0, likes: 0, comments: 0, shares: 0 } };
        }
        if (p.status === 'Postado' && p.metrics && p.postedAt && now - p.postedAt < 6 * HOUR) {
          changed = true;
          const g = 1 + live() * 0.04;
          return { ...p, metrics: { reach: Math.round(p.metrics.reach * g + 60 * live()), likes: Math.round(p.metrics.likes * g + 4 * live()), comments: Math.round(p.metrics.comments * g + live()), shares: Math.round(p.metrics.shares * g + live()) } };
        }
        return p;
      });
      // Casos com resposta postada viram "Publicado".
      const postedCases = new Set(pieces.filter((p) => p.caseId && p.status === 'Postado').map((p) => p.caseId));
      const cases = s.cases.map((c) =>
        c.state === 'Pronto para publicar' && postedCases.has(c.id)
          ? { ...c, state: 'Publicado' as CaseState, publishedAt: now, history: [...c.history, { at: now, who: 'Agendador', what: 'Resposta postada nos canais oficiais' }] }
          : c,
      );
      if (changed) patch = { ...patch, pieces, cases, audit: au.slice(0, 300) };
    }
    return patch;
  });
}

export function start() {
  if (timer || typeof window === 'undefined') return;
  get();
  timer = setInterval(tick, 1000);
}

const localSubscribe = (l: () => void) => {
  listeners.add(l);
  start();
  return () => {
    listeners.delete(l);
  };
};

// O modo sala abre em outra janela. Se ela foi aberta pela aplicação,
// usa a mesma simulação da janela que a abriu, para as telas mostrarem
// exatamente o que a equipe está vendo.
type Shared = { get: () => State; subscribe: (l: () => void) => () => void; actions: typeof actions };
function remote(): Shared | null {
  if (typeof window === 'undefined') return null;
  try {
    const o = window.opener as (Window & { __sala?: Shared }) | null;
    return o && o !== window && o.__sala ? o.__sala : null;
  } catch {
    return null;
  }
}

export function useSala(): State {
  const r = remote();
  return useSyncExternalStore(r ? r.subscribe : localSubscribe, r ? r.get : get, get);
}

// ── Ações ───────────────────────────────────────────────────

export const actions = {
  setRole: (role: Role) => set(() => ({ role })),
  toggleRun: () => set((s) => ({ running: !s.running })),
  setSpeed: (speed: number) => set(() => ({ speed })),
  toggleDiscreet: () => set((s) => ({ discreet: !s.discreet })),
  togglePause: () =>
    set((s) => ({ paused: !s.paused, audit: audit(s, s.role, s.paused ? 'Postagens retomadas' : 'PAUSA GERAL das postagens acionada') })),
  setLevel: (k: string, l: Level) => set((s) => ({ levels: { ...s.levels, [k]: l }, audit: audit(s, s.role, `Nível de "${k}" alterado para ${l}`) })),
  reset: () => {
    state = seed();
    emit();
  },

  simulateCrisis: () =>
    set((s) => {
      const theme = THEMES[Math.floor(live() * 3)].id;
      const city = CITIES[Math.floor(live() * CITIES.length)].name;
      const now = Date.now();
      const ms: Mention[] = [];
      for (let i = 0; i < 6; i++) ms.push(makeMention(live, now - i * 40000, { theme, city, sentiment: 'neg', forceSocial: true }));
      for (let i = 0; i < 3; i++) {
        const m = makeMention(live, now - i * 30000, { theme, city, sentiment: 'neg', forceSocial: false });
        m.relevance = 96;
        ms.push(m);
      }
      const p = ingest(s, ms);
      return { ...p, audit: [{ at: now, who: 'Simulação', what: `Crise simulada: ${themeName(theme)} em ${city}` }, ...(p.audit ?? s.audit)] };
    }),

  setMentionStatus: (id: string, status: Mention['status']) =>
    set((s) => ({ mentions: s.mentions.map((m) => (m.id === id ? { ...m, status } : m)), audit: audit(s, s.role, `Menção marcada como ${status}`) })),

  correct: (id: string, patch: { theme?: string; sentiment?: Sentiment }) =>
    set((s) => ({
      mentions: s.mentions.map((m) => (m.id === id ? { ...m, ...patch, corrected: true, confidence: 1 } : m)),
      audit: audit(s, s.role, `Classificação corrigida (${Object.values(patch).join(', ')})`),
    })),

  openCase: (mentionId: string): string => {
    let id = '';
    set((s) => {
      const m = s.mentions.find((x) => x.id === mentionId);
      if (!m) return;
      const now = Date.now();
      const c: Case = {
        id: uid('c'),
        code: `C-${String(s.seq).padStart(4, '0')}`,
        title: m.title,
        theme: m.theme,
        city: m.city,
        mentionIds: [m.id],
        severity: severityFor(m) ?? 'S3',
        state: 'Novo',
        owner: s.role === 'Coordenação editorial' ? 'Leonardo Simonini' : 'Tiago Pinheiro',
        createdAt: now,
        deadline: m.at + 24 * HOUR,
        history: [{ at: now, who: s.role, what: 'Caso aberto' }],
      };
      id = c.id;
      return {
        seq: s.seq + 1,
        cases: [c, ...s.cases],
        mentions: s.mentions.map((x) => (x.id === mentionId ? { ...x, status: 'caso', caseId: c.id } : x)),
        audit: audit(s, s.role, `Caso ${c.code} aberto`),
      };
    });
    return id;
  },

  generateDraft: (caseId: string) =>
    set((s) => ({
      cases: s.cases.map((c) => {
        if (c.id !== caseId) return c;
        const ms = s.mentions.filter((m) => c.mentionIds.includes(m.id));
        const d = buildDraft(c, ms, s.facts);
        d.version = (c.draft?.version ?? 0) + 1;
        return { ...c, draft: d, state: 'Minuta' as CaseState, history: [...c.history, { at: Date.now(), who: 'IA (simulada)', what: `Minuta gerada (versão ${d.version})` }] };
      }),
    })),

  editDraft: (caseId: string, text: string) =>
    set((s) => ({ cases: s.cases.map((c) => (c.id === caseId && c.draft ? { ...c, draft: { ...c.draft, text } } : c)) })),

  toChecking: (caseId: string) =>
    set((s) => ({
      cases: s.cases.map((c) => (c.id === caseId ? { ...c, state: 'Checagem' as CaseState, history: [...c.history, { at: Date.now(), who: s.role, what: 'Minuta enviada para checagem' }] } : c)),
    })),

  checkFact: (caseId: string, factId: string, v: boolean) =>
    set((s) => ({
      cases: s.cases.map((c) => (c.id === caseId && c.draft ? { ...c, draft: { ...c.draft, checked: { ...c.draft.checked, [factId]: v } } } : c)),
    })),

  toClient: (caseId: string) =>
    set((s) => ({
      cases: s.cases.map((c) => (c.id === caseId ? { ...c, state: 'Aprovação do cliente' as CaseState, history: [...c.history, { at: Date.now(), who: s.role, what: 'Fatos conferidos; enviado ao cliente' }] } : c)),
      audit: audit(s, s.role, 'Minuta enviada para aprovação do cliente'),
    })),

  clientDecision: (caseId: string, ok: boolean, note: string) =>
    set((s) => {
      const c = s.cases.find((x) => x.id === caseId);
      if (!c) return;
      const now = Date.now();
      let pieces = s.pieces;
      if (ok && c.draft) {
        const mk = (channel: Channel, text: string): Piece => ({
          id: uid('p'), origin: `Caso ${c.code}`, caseId, channel, level: 'A1', text, status: 'Agendado',
          scheduledAt: now + 5000, approvedBy: `Aprovador do cliente (${new Date(now).toLocaleTimeString('pt-BR')})`, attempts: 0,
        });
        pieces = [mk('Instagram', c.draft.text), mk('Facebook', c.draft.text), ...pieces];
      }
      return {
        pieces,
        cases: s.cases.map((x) =>
          x.id === caseId
            ? { ...x, state: (ok ? 'Pronto para publicar' : 'Minuta') as CaseState, history: [...x.history, { at: now, who: 'Aprovador do cliente', what: ok ? `Aprovado${note ? ': ' + note : ''}. Postagem agendada` : `Devolvido: ${note || 'sem comentário'}` }] }
            : x,
        ),
        audit: audit(s, 'Aprovador do cliente', `${c.code} ${ok ? 'aprovado' : 'devolvido'}`),
      };
    }),

  closeCase: (caseId: string, reason: string) =>
    set((s) => ({
      cases: s.cases.map((c) => (c.id === caseId ? { ...c, state: 'Encerrado' as CaseState, history: [...c.history, { at: Date.now(), who: s.role, what: `Encerrado: ${reason}` }] } : c)),
    })),

  addFact: (f: Omit<Fact, 'id'>) => set((s) => ({ facts: [{ ...f, id: uid('f') }, ...s.facts], audit: audit(s, s.role, `Fato cadastrado: ${f.title}`) })),

  generatePackage: (factId: string) =>
    set((s) => {
      const f = s.facts.find((x) => x.id === factId);
      if (!f) return;
      const lvl = s.levels['Card de resultado'];
      const ps = buildPackage(f, lvl).map((p) => ({ ...p, status: 'Em revisão' as PieceStatus }));
      return { pieces: [...ps, ...s.pieces], audit: audit(s, 'IA (simulada)', `Pacote de 3 peças criado a partir de "${f.title}"`) };
    }),

  reviewPiece: (id: string) =>
    set((s) => {
      const p = s.pieces.find((x) => x.id === id);
      if (!p) return;
      // A2: aprovado por modelo, vai direto para a grade. A1: precisa do cliente.
      const next: PieceStatus = p.level === 'A2' ? 'Agendado' : 'Aprovado';
      return {
        pieces: s.pieces.map((x) =>
          x.id === id
            ? { ...x, status: next, scheduledAt: next === 'Agendado' ? Date.now() + 30_000 : x.scheduledAt, approvedBy: p.level === 'A2' ? 'Modelo aprovado: card de resultado' : x.approvedBy }
            : x,
        ),
        audit: audit(s, s.role, `Peça revisada (${p.channel}, ${p.level})`),
      };
    }),

  approvePiece: (id: string) =>
    set((s) => ({
      pieces: s.pieces.map((x) => (x.id === id ? { ...x, status: 'Agendado', scheduledAt: Date.now() + 30_000, approvedBy: 'Aprovador do cliente' } : x)),
      audit: audit(s, 'Aprovador do cliente', 'Peça aprovada e agendada'),
    })),

  schedulePiece: (id: string, at: number) =>
    set((s) => ({ pieces: s.pieces.map((x) => (x.id === id ? { ...x, scheduledAt: at } : x)) })),

  postNow: (id: string) =>
    set((s) => ({ pieces: s.pieces.map((x) => (x.id === id ? { ...x, scheduledAt: Date.now() } : x)) })),
};

export const fmtTime = (t: number) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
export const fmtAgo = (t: number, now: number) => {
  const d = Math.max(0, now - t);
  if (d < MIN) return `${Math.floor(d / 1000)}s`;
  if (d < HOUR) return `${Math.floor(d / MIN)} min`;
  return `${Math.floor(d / HOUR)} h`;
};
export const fmtLeft = (deadline: number, now: number) => {
  const d = deadline - now;
  if (d <= 0) return 'vencido';
  const h = Math.floor(d / HOUR);
  const m = Math.floor((d % HOUR) / MIN);
  return `${h}h${String(m).padStart(2, '0')}`;
};
export { HOUR, MIN };

if (typeof window !== 'undefined' && !remote()) {
  (window as Window & { __sala?: Shared }).__sala = { get, subscribe: localSubscribe, actions };
}

export const act = (): typeof actions => remote()?.actions ?? actions;
