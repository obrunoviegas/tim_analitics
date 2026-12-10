import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { CITIES, THEMES, themeName, type Fact } from '@/sala/data';
import { actions, computeRisk, fmtAgo, useSala } from '@/sala/store';
import { Btn, C, Panel, riskColor } from '@/sala/ui';

export const Route = createFileRoute('/a-sala/fatos')({ component: Fatos });

const inp = 'rounded-md px-2 py-2 sm:py-1.5 text-base sm:text-xs border outline-none';
const st = { background: C.bg, borderColor: C.border, color: C.text };
const TYPES: Fact['type'][] = ['Investimento', 'Resultado', 'Obra', 'Programa', 'Quem produz'];

function Fatos() {
  const s = useSala();
  const nav = useNavigate();
  const [theme, setTheme] = useState('');
  const [form, setForm] = useState({ type: 'Resultado' as Fact['type'], title: '', value: '', city: 'Belo Horizonte', theme: 'saude', source: '', date: new Date().toISOString().slice(0, 10) });
  const list = s.facts.filter((f) => !theme || f.theme === theme);
  const risks = computeRisk(s.mentions, s.now, 'theme').slice(0, 3);
  const positives = s.mentions.filter((m) => m.status === 'positiva').slice(0, 6);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-4">
      <div className="space-y-4 min-w-0">
        <Panel
          title={`Banco de fatos · ${list.length}`}
          right={<select className={inp} style={st} value={theme} onChange={(e) => setTheme(e.target.value)}><option value="">Todos os temas</option>{THEMES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>}
        >
          <div className="overflow-x-auto"><table className="w-full text-sm">
            <thead><tr className="text-left text-[11px] uppercase" style={{ color: C.muted }}><th className="py-2 hidden sm:table-cell">Tipo</th><th>Fato</th><th className="hidden md:table-cell">Município</th><th className="hidden lg:table-cell">Fonte</th><th /></tr></thead>
            <tbody>
              {list.map((f) => (
                <tr key={f.id} className="border-t align-top" style={{ borderColor: C.border }}>
                  <td className="py-2.5 text-xs pr-2 hidden sm:table-cell" style={{ color: C.accent }}>{f.type}</td>
                  <td className="pr-3 py-2.5"><div className="font-medium">{f.title}</div><div className="text-xs" style={{ color: C.muted }}>{f.value} · {themeName(f.theme)}</div></td>
                  <td className="text-xs hidden md:table-cell">{f.city}</td>
                  <td className="text-[11px] pr-2 hidden lg:table-cell" style={{ color: C.muted }}>{f.source}<br />{f.date}</td>
                  <td className="text-right">
                    <Btn kind="primary" onClick={() => { actions.generatePackage(f.id); nav({ to: '/a-sala/automacao' }); }}><Sparkles size={12} className="inline" /> Criar peças</Btn>
                  </td>
                </tr>
              ))}
            </tbody>
          </table></div>
        </Panel>

        <Panel title="Cadastrar fato">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <select className={inp} style={st} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as Fact['type'] })}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
            <input className={inp + ' sm:col-span-3'} style={st} placeholder="Título (ex.: Novas creches entregues)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <input className={inp + ' sm:col-span-2'} style={st} placeholder="Dado (ex.: 24 creches, 3.000 vagas)" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} />
            <select className={inp} style={st} value={form.theme} onChange={(e) => setForm({ ...form, theme: e.target.value })}>{THEMES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
            <select className={inp} style={st} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}>{CITIES.map((c) => <option key={c.name}>{c.name}</option>)}</select>
            <input className={inp + ' sm:col-span-3'} style={st} placeholder="Fonte (obrigatória)" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} />
            <Btn kind="primary" disabled={!form.title || !form.value || !form.source} onClick={() => { actions.addFact(form); setForm({ ...form, title: '', value: '', source: '' }); }}>Salvar fato</Btn>
          </div>
        </Panel>
      </div>

      <div className="space-y-4">
        <Panel title="Programa semanal · próximo episódio">
          <div className="text-sm font-semibold">Episódio 8 · gravação quinta, 14h</div>
          <div className="text-[11px] mb-3" style={{ color: C.muted }}>Pauta sugerida pelo sistema: fatos recentes + temas em que o risco está subindo</div>
          <ol className="space-y-2 text-sm list-decimal pl-4">
            {risks.map((r) => {
              const f = s.facts.find((x) => x.theme === r.key);
              return (
                <li key={r.key}>
                  {f ? <><b>{f.title}</b> ({f.city}) — {f.value}</> : <>Buscar fato positivo sobre {r.label}</>}
                  <div className="text-[11px]" style={{ color: riskColor(r.value) }}>Contraponto: risco de {r.label} em {r.value}</div>
                </li>
              );
            })}
            <li><b>Quem produz:</b> {s.facts.find((f) => f.type === 'Quem produz')?.title}</li>
          </ol>
          <div className="mt-3 text-[11px]" style={{ color: C.muted }}>Roteiro por IA, cortes automáticos para Reels/Shorts e métricas entram na fase 3.</div>
        </Panel>
        <Panel title="Menções marcadas como pauta positiva">
          <ul className="space-y-2 text-sm">
            {positives.map((m) => (
              <li key={m.id}><div className="text-[11px]" style={{ color: C.muted }}>{m.source.name} · {m.city} · há {fmtAgo(m.at, s.now)}</div>{m.title}</li>
            ))}
            {!positives.length && <li className="text-xs" style={{ color: C.muted }}>Use "Pauta +" na caixa de entrada.</li>}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
