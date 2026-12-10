import { createFileRoute, Link } from '@tanstack/react-router';
import { useMemo } from 'react';
import { Bar as RBar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { themeName } from '@/sala/data';
import { computeRisk, fmtAgo, fmtLeft, HOUR, useSala } from '@/sala/store';
import { C, MGMap, Panel, riskColor, SentPill, SevPill, Stat } from '@/sala/ui';

export const Route = createFileRoute('/a-sala/')({ component: Painel });

export function hourly(mentions: { at: number; sentiment: string }[], now: number) {
  const rows = Array.from({ length: 24 }, (_, i) => {
    const end = now - (23 - i) * HOUR;
    return { h: new Date(end).getHours() + 'h', start: end - HOUR, end, Positivo: 0, Neutro: 0, Negativo: 0 };
  });
  for (const m of mentions) {
    const idx = 23 - Math.floor((now - m.at) / HOUR);
    if (idx < 0 || idx > 23) continue;
    const k = m.sentiment === 'pos' ? 'Positivo' : m.sentiment === 'neg' ? 'Negativo' : 'Neutro';
    rows[idx][k]++;
  }
  return rows;
}

function Painel() {
  const s = useSala();
  const now = s.now;
  const day = s.mentions.filter((m) => m.at > now - 24 * HOUR);
  const neg = day.filter((m) => m.sentiment === 'neg').length;
  const pos = day.filter((m) => m.sentiment === 'pos').length;
  const open = s.cases.filter((c) => c.state !== 'Encerrado');
  const posted = s.pieces.filter((p) => p.status === 'Postado' && p.postedAt && p.postedAt > now - 24 * HOUR);
  const data = useMemo(() => hourly(day, now), [s.mentions.length, Math.floor(now / 60000)]); // eslint-disable-line
  const risks = useMemo(() => computeRisk(s.mentions, now, 'theme'), [s.mentions.length, Math.floor(now / 15000)]); // eslint-disable-line
  const latest = s.mentions.slice(0, 8);

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
        <Stat label="Menções (24 h)" value={day.length} sub={`${day.filter((m) => m.source.type === 'imprensa').length} imprensa · ${day.filter((m) => m.source.type === 'rede').length} redes`} />
        <Stat label="Negativas" value={`${Math.round((neg / Math.max(1, day.length)) * 100)}%`} color={C.neg} sub={`${neg} menções`} />
        <Stat label="Positivas" value={`${Math.round((pos / Math.max(1, day.length)) * 100)}%`} color={C.pos} sub={`${pos} menções`} />
        <Stat label="Casos abertos" value={open.length} sub={`${open.filter((c) => c.severity === 'S1' || c.severity === 'S2').length} críticos ou altos`} />
        <Stat label="Posts automáticos (24 h)" value={posted.length} sub={s.paused ? 'Fila pausada' : 'Fila ativa'} color={s.paused ? C.accent : undefined} />
        <Stat label="Maior risco agora" value={risks[0]?.value ?? 0} color={riskColor(risks[0]?.value ?? 0)} sub={risks[0]?.label} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Panel title="Volume por hora e sentimento" className="lg:col-span-2">
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={data} margin={{ left: -20 }}>
                <XAxis dataKey="h" tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 8 }} cursor={{ fill: '#5b2a860d' }} />
                <RBar dataKey="Negativo" stackId="a" fill={C.neg} />
                <RBar dataKey="Neutro" stackId="a" fill="#c9c2d6" />
                <RBar dataKey="Positivo" stackId="a" fill={C.pos} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Mapa de Minas · última hora">
          <div className="h-64"><MGMap mentions={s.mentions} now={now} /></div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <Panel title="Últimas menções" right={<Link to="/a-sala/mencoes" className="text-xs" style={{ color: C.accent }}>Caixa de entrada →</Link>}>
          <ul className="space-y-2.5">
            {latest.map((m) => (
              <li key={m.id} className="text-sm">
                <div className="flex items-center gap-2 text-[11px]" style={{ color: C.muted }}>
                  <span>{m.source.name}</span>·<span>{m.city}</span>·<span>há {fmtAgo(m.at, now)}</span>
                  <span className="ml-auto"><SentPill s={m.sentiment} /></span>
                </div>
                <div className="truncate">{m.title}</div>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Casos e prazo de 24 h" right={<Link to="/a-sala/casos" className="text-xs" style={{ color: C.accent }}>Ver casos →</Link>}>
          <ul className="space-y-3">
            {open.slice(0, 6).map((c) => {
              const frac = (now - c.createdAt) / (c.deadline - c.createdAt);
              return (
                <li key={c.id}>
                  <Link to="/a-sala/casos" search={{ id: c.id }} className="block">
                    <div className="flex items-center gap-2 text-[11px]">
                      <span style={{ color: C.muted }}>{c.code}</span>
                      <SevPill s={c.severity} />
                      <span style={{ color: C.muted }}>{c.state}</span>
                      <span className="ml-auto tabular-nums font-semibold" style={{ color: frac > 0.75 ? C.neg : C.text }}>{fmtLeft(c.deadline, now)}</span>
                    </div>
                    <div className="text-sm truncate">{c.title}</div>
                    <div className="h-1 mt-1 rounded-full" style={{ background: C.track }}>
                      <div className="h-full rounded-full" style={{ width: `${Math.min(100, frac * 100)}%`, background: frac > 0.75 ? C.neg : frac > 0.5 ? '#b98900' : C.pos }} />
                    </div>
                  </Link>
                </li>
              );
            })}
            {!open.length && <li className="text-sm" style={{ color: C.muted }}>Nenhum caso aberto.</li>}
          </ul>
        </Panel>
        <Panel title="Temas sensíveis" right={<Link to="/a-sala/radar" className="text-xs" style={{ color: C.accent }}>Radar →</Link>}>
          <ul className="space-y-2.5">
            {risks.slice(0, 7).map((r) => (
              <li key={r.key} className="flex items-center gap-3 text-sm">
                <span className="w-28 sm:w-36 truncate">{themeName(r.key)}</span>
                <div className="flex-1 h-2 rounded-full" style={{ background: C.track }}>
                  <div className="h-full rounded-full transition-all" style={{ width: `${r.value}%`, background: riskColor(r.value) }} />
                </div>
                <span className="w-8 text-right tabular-nums font-semibold" style={{ color: riskColor(r.value) }}>{r.value}</span>
                <span className="w-12 text-[11px] hidden sm:inline" style={{ color: C.muted }}>{r.trend === 'sobe' ? '▲ sobe' : r.trend === 'cai' ? '▼ cai' : '■'}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
