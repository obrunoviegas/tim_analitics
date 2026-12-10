import { useEffect, useState, type ReactNode } from 'react';
import mapaMinas from '@/assets/mapa_minas_gerais.svg';
import { CITIES, type Mention, type Sentiment, type Severity } from './data';

// Paleta clara inspirada nos materiais institucionais de Minas
// (roxo como cor principal, amarelo como destaque, tipografia Lato).
// Sem logotipo, brasão ou nome oficial: é uma referência de estilo.
export const C = {
  bg: '#f5f4f9',
  panel: '#ffffff',
  panel2: '#faf9fc',
  border: '#e7e4ee',
  text: '#1d1730',
  text2: '#3d3556',
  muted: '#6e6787',
  accent: '#5b2a86',
  accent2: '#f2b705',
  soft: '#f1ebf8',
  track: '#ece9f2',
  pos: '#15803d',
  neu: '#8b8aa0',
  neg: '#d32f2f',
};

export const SENT: Record<Sentiment, { label: string; color: string }> = {
  pos: { label: 'Positivo', color: C.pos },
  neu: { label: 'Neutro', color: C.neu },
  neg: { label: 'Negativo', color: C.neg },
};

export const SEV: Record<Severity, { label: string; color: string }> = {
  S1: { label: 'S1 · Crítico', color: '#d32f2f' },
  S2: { label: 'S2 · Alto', color: '#e2620b' },
  S3: { label: 'S3 · Médio', color: '#b98900' },
  S4: { label: 'S4 · Info', color: '#7c7893' },
};

export function ClientOnly({ children }: { children: ReactNode }) {
  const [ok, setOk] = useState(false);
  useEffect(() => setOk(true), []);
  if (!ok)
    return (
      <div className="min-h-screen flex items-center justify-center text-sm" style={{ background: C.bg, color: C.muted }}>
        Carregando simulação…
      </div>
    );
  return <>{children}</>;
}

export function Panel({ title, right, children, className = '' }: { title?: ReactNode; right?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border flex flex-col min-h-0 shadow-[0_1px_3px_rgba(40,20,70,0.05)] ${className}`} style={{ background: C.panel, borderColor: C.border }}>
      {title && (
        <header className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 pt-4 pb-1">
          <h3 className="text-[15px] font-bold" style={{ color: C.text }}>{title}</h3>
          {right}
        </header>
      )}
      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3 flex-1 min-h-0">{children}</div>
    </section>
  );
}

export function Pill({ color, children, solid = false }: { color: string; children: ReactNode; solid?: boolean }) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap"
      style={solid ? { background: color, color: '#fff' } : { background: color + '12', color, border: `1px solid ${color}40` }}
    >
      {children}
    </span>
  );
}

export const SentPill = ({ s }: { s: Sentiment }) => <Pill color={SENT[s].color}>{SENT[s].label}</Pill>;
export const SevPill = ({ s }: { s: Severity }) => <Pill color={SEV[s].color} solid={s === 'S1'}>{SEV[s].label}</Pill>;

export function Btn({ children, onClick, kind = 'ghost', disabled, title, className = '' }: { children: ReactNode; onClick?: () => void; kind?: 'primary' | 'ghost' | 'danger' | 'ok'; disabled?: boolean; title?: string; className?: string }) {
  const styles = {
    primary: { background: C.accent, color: '#fff', border: C.accent },
    ghost: { background: '#fff', color: C.text, border: C.border },
    danger: { background: '#fdecec', color: '#b91c1c', border: '#f3c4c4' },
    ok: { background: '#e8f5ec', color: '#166534', border: '#b7e0c3' },
  }[kind];
  return (
    <button
      title={title}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-lg px-3 py-2 sm:py-1.5 text-xs font-bold border transition-opacity hover:opacity-85 disabled:opacity-35 disabled:cursor-not-allowed ${className}`}
      style={{ background: styles.background, color: styles.color, borderColor: styles.border }}
    >
      {children}
    </button>
  );
}

export function Stat({ label, value, sub, color }: { label: string; value: ReactNode; sub?: ReactNode; color?: string }) {
  return (
    <div className="rounded-2xl border px-4 py-3 sm:px-5 sm:py-4 shadow-[0_1px_3px_rgba(40,20,70,0.05)]" style={{ background: C.panel, borderColor: C.border }}>
      <div className="text-xs font-semibold" style={{ color: C.muted }}>{label}</div>
      <div className="text-[24px] sm:text-[28px] font-black mt-1 tabular-nums leading-none" style={{ color: color ?? C.text }}>{value}</div>
      {sub && <div className="text-[11px] mt-0.5" style={{ color: C.muted }}>{sub}</div>}
    </div>
  );
}

// ── Mapa de Minas Gerais ─────────────────────────────────────
// Base: src/assets/mapa_minas_gerais.svg (1200 × 900). Os pinos são
// desenhados por cima, no mesmo sistema de coordenadas do arquivo.

const VB_W = 1200, VB_H = 900, OFF_X = 130, OFF_Y = 85; // translate do <g> do arquivo
const X0 = 100, X1 = 975, Y0 = 72, Y1 = 705; // área do contorno onde cabem os municípios
const LON0 = -51.05, LON1 = -39.95, LAT0 = -14.25, LAT1 = -22.9;
const px = (lon: number) => OFF_X + X0 + ((lon - LON0) / (LON1 - LON0)) * (X1 - X0);
const py = (lat: number) => OFF_Y + Y0 + ((lat - LAT0) / (LAT1 - LAT0)) * (Y1 - Y0);

export function MGMap({ mentions, now, windowMs = 3600_000, big = false, onCity }: { mentions: Mention[]; now: number; windowMs?: number; big?: boolean; onCity?: (c: string) => void }) {
  const recent = mentions.filter((m) => m.at > now - windowMs);
  const byCity = new Map<string, Mention[]>();
  recent.forEach((m) => byCity.set(m.city, [...(byCity.get(m.city) ?? []), m]));
  const fs = big ? 28 : 34;
  return (
    <div className="relative w-full h-full">
      <img src={mapaMinas} alt="Mapa de Minas Gerais" className="absolute inset-0 w-full h-full object-contain select-none" draggable={false} />
      <svg viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid meet" className="absolute inset-0 w-full h-full">
        {CITIES.map((c) => {
          const ms = byCity.get(c.name) ?? [];
          const x = px(c.lon), y = py(c.lat);
          const neg = ms.filter((m) => m.sentiment === 'neg').length;
          const pos = ms.filter((m) => m.sentiment === 'pos').length;
          const color = !ms.length ? '#cdc5da' : neg > pos ? C.neg : pos > neg ? C.pos : C.neu;
          const r = ms.length ? Math.min(36, 11 + Math.sqrt(ms.length) * 7) : 6;
          const fresh = ms.some((m) => now - m.at < 120_000);
          return (
            <g key={c.name} onClick={() => onCity?.(c.name)} style={{ cursor: onCity ? 'pointer' : 'default' }}>
              <title>{`${c.name}: ${ms.length} menções na última hora`}</title>
              {fresh && (
                <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={4}>
                  <animate attributeName="r" from={r} to={r + 44} dur="1.6s" repeatCount="indefinite" />
                  <animate attributeName="opacity" from="0.9" to="0" dur="1.6s" repeatCount="indefinite" />
                </circle>
              )}
              <circle cx={x} cy={y} r={r} fill={color} fillOpacity={ms.length ? 0.9 : 1} stroke="#fff" strokeWidth={3} />
              {ms.length > 0 && (ms.length >= 2 || big) && (
                <text x={x > 820 ? x - r - 6 : x + r + 6} textAnchor={x > 820 ? 'end' : 'start'} y={y + fs / 3} fontSize={fs} fontWeight={700} fill={C.text} style={{ paintOrder: 'stroke', stroke: '#fff', strokeWidth: 6, fontFamily: 'Lato, system-ui, sans-serif' }}>
                  {c.name} · {ms.length}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function Bar({ value, color = C.accent }: { value: number; color?: string }) {
  return (
    <div className="h-1.5 rounded-full w-full" style={{ background: C.track }}>
      <div className="h-full rounded-full transition-all" style={{ width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%`, background: color }} />
    </div>
  );
}

export const riskColor = (v: number) => (v >= 60 ? '#d32f2f' : v >= 40 ? '#e2620b' : v >= 25 ? '#b98900' : '#15803d');
