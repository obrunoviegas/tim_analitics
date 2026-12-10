import { createFileRoute } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import { computeRisk, useSala } from '@/sala/store';
import { Bar, C, MGMap, Panel, riskColor } from '@/sala/ui';

export const Route = createFileRoute('/a-sala/radar')({ component: RadarPage });

function RadarPage() {
  const s = useSala();
  const tick = Math.floor(s.now / 10000);
  const themes = useMemo(() => computeRisk(s.mentions, s.now, 'theme'), [s.mentions.length, tick]); // eslint-disable-line
  const cities = useMemo(() => computeRisk(s.mentions, s.now, 'city'), [s.mentions.length, tick]); // eslint-disable-line
  const [selKey, setSel] = useState<string | null>(null);
  const sel = themes.find((t) => t.key === selKey) ?? cities.find((c) => c.key === selKey) ?? themes[0];
  const LIMIT = 55;

  return (
    <div className="space-y-4">
      <p className="text-sm" style={{ color: C.muted }}>
        O índice vai de 0 a 100 e aponta o que pode virar crise. Não é previsão: é um sinal explicável para a equipe agir antes. Limite de alerta definido pela coordenação: <b style={{ color: C.text }}>{LIMIT}</b>.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <Panel title="Por tema">
          <ul className="space-y-1">
            {themes.map((r) => (
              <li key={r.key}>
                <button onClick={() => setSel(r.key)} className="w-full flex items-center gap-3 text-sm rounded-md px-2 py-1.5 hover:bg-black/[0.03]" style={sel?.key === r.key ? { background: C.soft } : {}}>
                  <span className="w-28 sm:w-36 text-left truncate">{r.label}</span>
                  <div className="flex-1"><Bar value={r.value / 100} color={riskColor(r.value)} /></div>
                  <span className="w-8 text-right font-semibold tabular-nums" style={{ color: riskColor(r.value) }}>{r.value}</span>
                  <span className="w-4 text-[11px]" style={{ color: C.muted }}>{r.trend === 'sobe' ? '▲' : r.trend === 'cai' ? '▼' : '■'}</span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title={`Por que "${sel?.label}" está em ${sel?.value}`}>
          {sel && (
            <>
              {sel.value >= LIMIT && (
                <div className="rounded-md px-3 py-2 mb-3 text-sm font-semibold" style={{ background: '#fdecec', color: '#b91c1c' }}>
                  Pode virar crise: acima do limite. Sugestão: pauta positiva sobre o tema e resposta preparada. Na fase 3, postagens automáticas de rotina sobre o tema ficam bloqueadas sozinhas.
                </div>
              )}
              <ul className="space-y-3">
                {sel.signals.map((g) => (
                  <li key={g.label} className="text-sm">
                    <div className="flex justify-between"><span>{g.label}</span><span className="tabular-nums" style={{ color: C.muted }}>{Math.round(g.value * 100)}%</span></div>
                    <Bar value={g.value} color={riskColor(g.value * 100)} />
                    <div className="text-[11px] mt-0.5" style={{ color: C.muted }}>{g.detail}</div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Panel>
        <Panel title="Por município · clique no mapa">
          <div className="h-56"><MGMap mentions={s.mentions} now={s.now} onCity={(c) => setSel(c)} /></div>
          <ul className="mt-2 space-y-1 text-sm">
            {cities.slice(0, 5).map((r) => (
              <li key={r.key} className="flex items-center gap-2 cursor-pointer" onClick={() => setSel(r.key)}>
                <span className="flex-1">{r.label}</span>
                <span className="text-[11px]" style={{ color: C.muted }}>{r.count} na última hora</span>
                <span className="w-8 text-right font-semibold" style={{ color: riskColor(r.value) }}>{r.value}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <Panel title="Calendário de eventos sensíveis (fictício)">
        <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 text-sm">
          {[
            ['12/12', 'Votação do orçamento na Assembleia', 'Economia e emprego'],
            ['15/12', 'Início das chuvas fortes previsto', 'Obras e estradas'],
            ['18/12', 'Divulgação de dados de segurança', 'Segurança'],
            ['20/12', 'Fim do ano letivo estadual', 'Educação'],
          ].map(([d, t, th]) => (
            <li key={d} className="rounded-lg border p-3" style={{ borderColor: C.border }}>
              <div className="text-xs font-bold" style={{ color: C.accent }}>{d}</div>
              <div>{t}</div>
              <div className="text-[11px]" style={{ color: C.muted }}>Soma peso ao tema {th}</div>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
