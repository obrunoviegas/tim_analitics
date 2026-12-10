import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useMemo } from 'react';
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { PRODUCT_NAME, themeName } from '@/sala/data';
import { act, computeRisk, fmtAgo, fmtLeft, HOUR, useSala } from '@/sala/store';
import { C, ClientOnly, MGMap, riskColor, SentPill, SevPill } from '@/sala/ui';

export const Route = createFileRoute('/telao')({
  validateSearch: (s: Record<string, unknown>): { tela?: number } => ({ tela: Number(s.tela) || undefined }),
  head: () => ({ meta: [{ title: `${PRODUCT_NAME} · modo sala` }] }),
  component: () => (
    <ClientOnly>
      <Telao />
    </ClientOnly>
  ),
});

function Frame({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border flex flex-col min-h-[340px] lg:min-h-0 max-h-[80vh] lg:max-h-none overflow-hidden" style={{ background: C.panel, borderColor: C.border }}>
      <header className="flex items-center gap-3 px-5 py-3 border-b" style={{ borderColor: C.border }}>
        <span className="text-xs font-bold rounded px-1.5" style={{ background: C.accent2, color: C.text }}>T{n}</span>
        <h2 className="text-xl font-black" style={{ color: C.accent }}>{title}</h2>
      </header>
      <div className="flex-1 min-h-0 p-5 overflow-hidden">{children}</div>
    </section>
  );
}

function Telao() {
  const s = useSala();
  const { tela } = Route.useSearch();
  const now = s.now;
  const hide = s.discreet;

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key.toLowerCase() === 'd' && act().toggleDiscreet();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);

  const press = s.mentions.filter((m) => m.source.type === 'imprensa').slice(0, 12);
  const social = s.mentions.filter((m) => m.source.type === 'rede').slice(0, 12);
  const minute = Math.floor(now / 60000);
  const series = useMemo(() => {
    const rows = Array.from({ length: 12 }, (_, i) => {
      const end = now - (11 - i) * 5 * 60000;
      const ms = s.mentions.filter((m) => m.at <= end && m.at > end - 5 * 60000);
      return { t: new Date(end).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), neg: ms.filter((m) => m.sentiment === 'neg').length, pos: ms.filter((m) => m.sentiment === 'pos').length };
    });
    return rows;
  }, [s.mentions.length, minute]); // eslint-disable-line
  const risks = useMemo(() => computeRisk(s.mentions, now, 'theme').slice(0, 5), [s.mentions.length, Math.floor(now / 10000)]); // eslint-disable-line
  const open = s.cases.filter((c) => c.state !== 'Encerrado' && c.state !== 'Publicado').slice(0, 4);
  const lastHour = s.mentions.filter((m) => m.at > now - HOUR);

  const screens: Record<number, React.ReactNode> = {
    1: (
      <Frame n={1} title="Noticiário">
        <ul className="space-y-4">
          {press.map((m) => (
            <li key={m.id} className="border-b pb-3" style={{ borderColor: C.border }}>
              <div className="flex items-center gap-3 text-sm" style={{ color: C.muted }}>
                <span className="font-semibold" style={{ color: C.text }}>{m.source.name}</span> · {m.city} · há {fmtAgo(m.at, now)} · {themeName(m.theme)}
                <span className="ml-auto"><SentPill s={m.sentiment} /></span>
              </div>
              <div className="text-base sm:text-lg xl:text-xl font-medium mt-1 leading-snug">{hide ? '••••••••••••••••••' : m.title}</div>
            </li>
          ))}
        </ul>
      </Frame>
    ),
    2: (
      <Frame n={2} title="Painel em tempo real">
        <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-4">
          {[
            ['Última hora', lastHour.length, C.text],
            ['Negativas', lastHour.filter((m) => m.sentiment === 'neg').length, C.neg],
            ['Positivas', lastHour.filter((m) => m.sentiment === 'pos').length, C.pos],
          ].map(([l, v, c]) => (
            <div key={l as string} className="rounded-xl p-3" style={{ background: C.panel2 }}>
              <div className="text-xs uppercase" style={{ color: C.muted }}>{l}</div>
              <div className="text-3xl sm:text-4xl font-bold tabular-nums" style={{ color: c as string }}>{v}</div>
            </div>
          ))}
        </div>
        <div className="h-40">
          <ResponsiveContainer>
            <AreaChart data={series} margin={{ left: -20, right: 8 }}>
              <XAxis dataKey="t" tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Area type="monotone" dataKey="neg" stroke={C.neg} fill={C.neg} fillOpacity={0.25} isAnimationActive={false} />
              <Area type="monotone" dataKey="pos" stroke={C.pos} fill={C.pos} fillOpacity={0.2} isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-4">
          <div>
            <div className="text-xs uppercase mb-2" style={{ color: C.muted }}>Temas sensíveis</div>
            {risks.map((r) => (
              <div key={r.key} className="flex items-center gap-2 text-base mb-1.5">
                <span className="flex-1 truncate">{r.label}</span>
                <span className="font-bold tabular-nums" style={{ color: riskColor(r.value) }}>{r.value}</span>
                <span className="text-xs w-4" style={{ color: C.muted }}>{r.trend === 'sobe' ? '▲' : r.trend === 'cai' ? '▼' : ''}</span>
              </div>
            ))}
          </div>
          <div>
            <div className="text-xs uppercase mb-2" style={{ color: C.muted }}>Casos em andamento</div>
            {open.map((c) => (
              <div key={c.id} className="flex items-center gap-2 text-sm mb-1.5">
                <SevPill s={c.severity} />
                <span className="flex-1 truncate">{hide ? c.code : c.title}</span>
                <span className="tabular-nums font-semibold">{fmtLeft(c.deadline, now)}</span>
              </div>
            ))}
          </div>
        </div>
      </Frame>
    ),
    3: (
      <Frame n={3} title="Mapa de Minas Gerais">
        <MGMap mentions={s.mentions} now={now} big />
      </Frame>
    ),
    4: (
      <Frame n={4} title="Redes sociais">
        <ul className="space-y-3">
          {social.map((m) => (
            <li key={m.id} className="rounded-xl p-3" style={{ background: C.panel2 }}>
              <div className="flex items-center gap-2 text-sm" style={{ color: C.muted }}>
                <span className="h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: C.track, color: C.text }}>{(m.author ?? '?')[1]?.toUpperCase()}</span>
                <span style={{ color: C.text }}>{hide ? '@••••••' : m.author}</span> · {m.source.name} · {m.city} · há {fmtAgo(m.at, now)}
                <span className="ml-auto"><SentPill s={m.sentiment} /></span>
              </div>
              <div className="text-base xl:text-lg mt-1">{hide ? '••••••••••••' : m.text}</div>
              <div className="text-xs mt-1" style={{ color: C.muted }}>{m.reach.toLocaleString('pt-BR')} visualizações</div>
            </li>
          ))}
        </ul>
      </Frame>
    ),
  };

  return (
    <div className="min-h-screen lg:h-screen w-full p-3 lg:p-4 flex flex-col gap-3" style={{ background: C.bg, color: C.text, fontFamily: 'Lato, system-ui, sans-serif', cursor: tela ? 'none' : 'auto' }}>
      <div className="flex flex-wrap items-center gap-y-1 text-sm" style={{ color: C.muted }}>
        <span className="font-bold tracking-[0.2em] uppercase" style={{ color: C.accent }}>{PRODUCT_NAME}</span>
        <span className="ml-3">Simulação · dados fictícios</span>
        {hide && <span className="ml-3 font-semibold" style={{ color: C.accent }}>Modo discreto</span>}
        <Link to="/a-sala" className="ml-4 text-xs underline" style={{ color: C.muted }}>Voltar ao sistema</Link>
        <span className="ml-auto tabular-nums text-lg" style={{ color: C.text }}>{new Date(now).toLocaleTimeString('pt-BR')}</span>
      </div>
      {tela && screens[tela] ? (
        <div className="flex-1 min-h-0 grid">{screens[tela]}</div>
      ) : (
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 lg:grid-rows-2 gap-3">
          {screens[1]}{screens[2]}{screens[3]}{screens[4]}
        </div>
      )}
    </div>
  );
}
