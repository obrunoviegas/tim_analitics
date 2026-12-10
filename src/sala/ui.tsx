import { useEffect, useState, type ReactNode } from 'react';
import { CITIES, MG_OUTLINE, type Mention, type Sentiment, type Severity } from './data';

export const C = {
  bg: '#0a1020',
  panel: '#101a2f',
  panel2: '#0d1628',
  border: '#1e2b47',
  text: '#e6ecf7',
  muted: '#8a9bbd',
  accent: '#f5b400',
  pos: '#22c55e',
  neu: '#94a3b8',
  neg: '#ef4444',
};

export const SENT: Record<Sentiment, { label: string; color: string }> = {
  pos: { label: 'Positivo', color: C.pos },
  neu: { label: 'Neutro', color: C.neu },
  neg: { label: 'Negativo', color: C.neg },
};

export const SEV: Record<Severity, { label: string; color: string }> = {
  S1: { label: 'S1 · Crítico', color: '#ef4444' },
  S2: { label: 'S2 · Alto', color: '#f97316' },
  S3: { label: 'S3 · Médio', color: '#eab308' },
  S4: { label: 'S4 · Info', color: '#64748b' },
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
    <section className={`rounded-xl border flex flex-col min-h-0 ${className}`} style={{ background: C.panel, borderColor: C.border }}>
      {title && (
        <header className="flex items-center justify-between px-4 py-2.5 border-b" style={{ borderColor: C.border }}>
          <h3 className="text-[13px] font-semibold tracking-wide uppercase" style={{ color: C.muted }}>{title}</h3>
          {right}
        </header>
      )}
      <div className="p-4 flex-1 min-h-0">{children}</div>
    </section>
  );
}

export function Pill({ color, children, solid = false }: { color: string; children: ReactNode; solid?: boolean }) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap"
      style={solid ? { background: color, color: '#0a1020' } : { background: color + '22', color, border: `1px solid ${color}55` }}
    >
      {children}
    </span>
  );
}

export const SentPill = ({ s }: { s: Sentiment }) => <Pill color={SENT[s].color}>{SENT[s].label}</Pill>;
export const SevPill = ({ s }: { s: Severity }) => <Pill color={SEV[s].color} solid={s === 'S1'}>{SEV[s].label}</Pill>;

export function Btn({ children, onClick, kind = 'ghost', disabled, title, className = '' }: { children: ReactNode; onClick?: () => void; kind?: 'primary' | 'ghost' | 'danger' | 'ok'; disabled?: boolean; title?: string; className?: string }) {
  const styles = {
    primary: { background: C.accent, color: '#0a1020', border: C.accent },
    ghost: { background: 'transparent', color: C.text, border: C.border },
    danger: { background: '#ef444422', color: '#fca5a5', border: '#ef444466' },
    ok: { background: '#22c55e22', color: '#86efac', border: '#22c55e66' },
  }[kind];
  return (
    <button
      title={title}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-md px-3 py-1.5 text-xs font-semibold border transition-opacity hover:opacity-85 disabled:opacity-35 disabled:cursor-not-allowed ${className}`}
      style={{ background: styles.background, color: styles.color, borderColor: styles.border }}
    >
      {children}
    </button>
  );
}

export function Stat({ label, value, sub, color }: { label: string; value: ReactNode; sub?: ReactNode; color?: string }) {
  return (
    <div className="rounded-xl border px-4 py-3" style={{ background: C.panel, borderColor: C.border }}>
      <div className="text-[11px] uppercase tracking-wide" style={{ color: C.muted }}>{label}</div>
      <div className="text-2xl font-bold mt-1 tabular-nums" style={{ color: color ?? C.text }}>{value}</div>
      {sub && <div className="text-[11px] mt-0.5" style={{ color: C.muted }}>{sub}</div>}
    </div>
  );
}

// ── Mapa de Minas Gerais ─────────────────────────────────────

const LON0 = -51.3, LON1 = -39.7, LAT0 = -14.0, LAT1 = -23.1;
const W = 600, H = 505;
const px = (lon: number) => ((lon - LON0) / (LON1 - LON0)) * W;
const py = (lat: number) => ((lat - LAT0) / (LAT1 - LAT0)) * H;
const OUTLINE = MG_OUTLINE.map(([lo, la], i) => `${i ? 'L' : 'M'}${px(lo).toFixed(1)},${py(la).toFixed(1)}`).join(' ') + 'Z';

export function MGMap({ mentions, now, windowMs = 3600_000, big = false, onCity }: { mentions: Mention[]; now: number; windowMs?: number; big?: boolean; onCity?: (c: string) => void }) {
  const recent = mentions.filter((m) => m.at > now - windowMs);
  const byCity = new Map<string, Mention[]>();
  recent.forEach((m) => byCity.set(m.city, [...(byCity.get(m.city) ?? []), m]));
  return (
    <svg viewBox={`-10 -10 ${W + 20} ${H + 20}`} className="w-full h-full">
      <defs>
        <radialGradient id="mgfill" cx="50%" cy="45%" r="70%">
          <stop offset="0%" stopColor="#16264a" />
          <stop offset="100%" stopColor="#0f1a33" />
        </radialGradient>
      </defs>
      <path d={OUTLINE} fill="url(#mgfill)" stroke="#3b5488" strokeWidth={1.5} />
      {CITIES.map((c) => {
        const ms = byCity.get(c.name) ?? [];
        const x = px(c.lon), y = py(c.lat);
        const neg = ms.filter((m) => m.sentiment === 'neg').length;
        const pos = ms.filter((m) => m.sentiment === 'pos').length;
        const color = !ms.length ? '#334766' : neg > pos ? C.neg : pos > neg ? C.pos : C.neu;
        const r = ms.length ? Math.min(16, 4 + Math.sqrt(ms.length) * 3) : 2.5;
        const fresh = ms.some((m) => now - m.at < 120_000);
        return (
          <g key={c.name} onClick={() => onCity?.(c.name)} style={{ cursor: onCity ? 'pointer' : 'default' }}>
            {fresh && (
              <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={2}>
                <animate attributeName="r" from={r} to={r + 22} dur="1.6s" repeatCount="indefinite" />
                <animate attributeName="opacity" from="0.9" to="0" dur="1.6s" repeatCount="indefinite" />
              </circle>
            )}
            <circle cx={x} cy={y} r={r} fill={color} fillOpacity={ms.length ? 0.85 : 1} stroke="#0a1020" strokeWidth={1} />
            {(ms.length >= 2 || big) && ms.length > 0 && (
              <text x={x + r + 3} y={y + 4} fontSize={big ? 13 : 11} fill={C.text} style={{ paintOrder: 'stroke', stroke: '#0a1020', strokeWidth: 3 }}>
                {c.name} · {ms.length}
              </text>
            )}
          </g>
        );
      })}
      <text x={W - 4} y={H + 6} fontSize={10} textAnchor="end" fill={C.muted}>Contorno aproximado · menções da última hora</text>
    </svg>
  );
}

export function Bar({ value, color = C.accent }: { value: number; color?: string }) {
  return (
    <div className="h-1.5 rounded-full w-full" style={{ background: '#1e2b47' }}>
      <div className="h-full rounded-full transition-all" style={{ width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%`, background: color }} />
    </div>
  );
}

export const riskColor = (v: number) => (v >= 60 ? '#ef4444' : v >= 40 ? '#f97316' : v >= 25 ? '#eab308' : '#22c55e');
