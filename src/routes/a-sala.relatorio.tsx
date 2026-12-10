import { createFileRoute } from '@tanstack/react-router';
import { THEMES, themeName } from '@/sala/data';
import { fmtTime, HOUR, useSala } from '@/sala/store';
import { Btn, C, Panel, Stat } from '@/sala/ui';

export const Route = createFileRoute('/a-sala/relatorio')({ component: Relatorio });

function csv(rows: (string | number)[][]) {
  return rows.map((r) => r.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(';')).join('\n');
}

function Relatorio() {
  const s = useSala();
  const week = s.mentions;
  const n = week.length || 1;
  const pct = (x: number) => `${Math.round((x / n) * 100)}%`;
  const done = s.cases.filter((c) => c.publishedAt);
  const avgH = done.length ? done.reduce((a, c) => a + (c.publishedAt! - c.createdAt), 0) / done.length / HOUR : 0;
  const posted = s.pieces.filter((p) => p.status === 'Postado');
  const reach = posted.reduce((a, p) => a + (p.metrics?.reach ?? 0), 0);

  const download = () => {
    const rows = [['data', 'fonte', 'tipo', 'municipio', 'tema', 'sentimento', 'relevancia', 'titulo'], ...s.mentions.map((m) => [new Date(m.at).toISOString(), m.source.name, m.source.type, m.city, themeName(m.theme), m.sentiment, m.relevance, m.title])];
    const blob = new Blob([csv(rows)], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'mencoes-simulacao.csv';
    a.click();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center">
        <h2 className="text-lg font-semibold flex-1">Relatório do período (simulação)</h2>
        {!import.meta.env.VITE_STATIC && <Btn onClick={download}>Exportar menções (CSV)</Btn>}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
        <Stat label="Menções" value={week.length} />
        <Stat label="Negativas" value={pct(week.filter((m) => m.sentiment === 'neg').length)} color={C.neg} />
        <Stat label="Positivas" value={pct(week.filter((m) => m.sentiment === 'pos').length)} color={C.pos} />
        <Stat label="Casos respondidos" value={done.length} sub={`de ${s.cases.length} abertos`} />
        <Stat label="Tempo médio até a resposta" value={`${avgH.toFixed(1)} h`} sub="meta: até 24 h" color={avgH <= 24 ? C.pos : C.neg} />
        <Stat label="Posts automáticos" value={posted.length} sub={`${reach.toLocaleString('pt-BR')} de alcance`} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Panel title="Sentimento por tema">
          <table className="w-full text-sm">
            <thead><tr className="text-[11px] uppercase text-left" style={{ color: C.muted }}><th className="py-1">Tema</th><th className="text-right">Menções</th><th className="text-right">Neg.</th><th className="text-right">Pos.</th></tr></thead>
            <tbody>
              {THEMES.map((t) => {
                const ms = week.filter((m) => m.theme === t.id);
                return (
                  <tr key={t.id} className="border-t" style={{ borderColor: C.border }}>
                    <td className="py-1.5">{t.name}</td>
                    <td className="text-right tabular-nums">{ms.length}</td>
                    <td className="text-right tabular-nums" style={{ color: C.neg }}>{ms.filter((m) => m.sentiment === 'neg').length}</td>
                    <td className="text-right tabular-nums" style={{ color: C.pos }}>{ms.filter((m) => m.sentiment === 'pos').length}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Panel>
        <Panel title="Trilha de auditoria">
          <ul className="space-y-1.5 text-xs max-h-80 overflow-auto">
            {s.audit.slice(0, 80).map((a, i) => (
              <li key={i}><span className="tabular-nums" style={{ color: C.muted }}>{fmtTime(a.at)}</span> · <b>{a.who}</b>: {a.what}</li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
