import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { Fragment, useState } from 'react';
import { CITIES, THEMES, themeName, type Sentiment } from '@/sala/data';
import { actions, fmtAgo, severityFor, useSala } from '@/sala/store';
import { Btn, C, Panel, SENT, SentPill, SevPill } from '@/sala/ui';

export const Route = createFileRoute('/sala-de-guerra/mencoes')({ component: Inbox });

const sel = 'rounded-md px-2 py-1.5 text-xs border outline-none';
const selStyle = { background: C.bg, borderColor: C.border, color: C.text };

function Inbox() {
  const s = useSala();
  const nav = useNavigate();
  const [status, setStatus] = useState('nova');
  const [sent, setSent] = useState('');
  const [theme, setTheme] = useState('');
  const [city, setCity] = useState('');
  const [src, setSrc] = useState('');
  const [q, setQ] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

  const list = s.mentions
    .filter((m) => (!status || m.status === status) && (!sent || m.sentiment === sent) && (!theme || m.theme === theme) && (!city || m.city === city) && (!src || m.source.type === src))
    .filter((m) => !q || (m.title + m.text + m.source.name).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (status === 'nova' ? b.relevance + (b.sentiment === 'neg' ? 20 : 0) - (a.relevance + (a.sentiment === 'neg' ? 20 : 0)) : b.at - a.at))
    .slice(0, 150);

  return (
    <Panel
      title={`Caixa de entrada · ${list.length} itens`}
      right={
        <div className="flex gap-2 items-center">
          <input placeholder="Buscar" value={q} onChange={(e) => setQ(e.target.value)} className={sel} style={selStyle} />
          <select className={sel} style={selStyle} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="nova">Novas (ordem de risco)</option><option value="triada">Triadas</option><option value="caso">Em caso</option><option value="positiva">Pauta positiva</option><option value="descartada">Descartadas</option><option value="">Todas</option>
          </select>
          <select className={sel} style={selStyle} value={src} onChange={(e) => setSrc(e.target.value)}><option value="">Imprensa e redes</option><option value="imprensa">Imprensa</option><option value="rede">Redes</option></select>
          <select className={sel} style={selStyle} value={sent} onChange={(e) => setSent(e.target.value)}><option value="">Sentimento</option><option value="neg">Negativo</option><option value="neu">Neutro</option><option value="pos">Positivo</option></select>
          <select className={sel} style={selStyle} value={theme} onChange={(e) => setTheme(e.target.value)}><option value="">Tema</option>{THEMES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
          <select className={sel} style={selStyle} value={city} onChange={(e) => setCity(e.target.value)}><option value="">Município</option>{CITIES.map((c) => <option key={c.name}>{c.name}</option>)}</select>
        </div>
      }
    >
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-[11px] uppercase" style={{ color: C.muted }}>
            <th className="py-2 w-16">Há</th><th>Fonte</th><th>Menção</th><th>Tema (IA)</th><th>Sentimento (IA)</th><th>Local</th><th className="text-right">Relev.</th><th>Alerta</th><th className="text-right">Ações</th>
          </tr>
        </thead>
        <tbody>
          {list.map((m) => {
            const sev = severityFor(m);
            const open = openId === m.id;
            return (
              <Fragment key={m.id}>
                <tr key={m.id} className="border-t align-top hover:bg-white/[0.02] cursor-pointer" style={{ borderColor: C.border }} onClick={() => setOpenId(open ? null : m.id)}>
                  <td className="py-2.5 tabular-nums text-xs" style={{ color: C.muted }}>{fmtAgo(m.at, s.now)}</td>
                  <td className="text-xs pr-3"><div>{m.source.name}</div><div style={{ color: C.muted }}>{m.source.type === 'rede' ? m.author : 'imprensa'}</div></td>
                  <td className="pr-3 max-w-md"><div className="font-medium">{m.title}</div>{m.source.type === 'imprensa' && <div className="text-xs truncate" style={{ color: C.muted }}>{m.text}</div>}</td>
                  <td className="text-xs pr-2">{themeName(m.theme)}{m.corrected && <span style={{ color: C.accent }}> ✎</span>}</td>
                  <td className="pr-2"><SentPill s={m.sentiment} /><div className="text-[10px] mt-0.5" style={{ color: C.muted }}>{Math.round(m.confidence * 100)}% conf.</div></td>
                  <td className="text-xs">{m.city}</td>
                  <td className="text-right tabular-nums">{m.relevance}</td>
                  <td className="pl-2">{sev && <SevPill s={sev} />}</td>
                  <td className="text-right whitespace-nowrap space-x-1" onClick={(e) => e.stopPropagation()}>
                    {m.status === 'caso' ? (
                      <Btn onClick={() => nav({ to: '/sala-de-guerra/casos', search: { id: m.caseId } })}>Ver caso</Btn>
                    ) : (
                      <>
                        <Btn kind="primary" onClick={() => { const id = actions.openCase(m.id); nav({ to: '/sala-de-guerra/casos', search: { id } }); }}>Abrir caso</Btn>
                        <Btn kind="ok" onClick={() => actions.setMentionStatus(m.id, 'positiva')}>Pauta +</Btn>
                        <Btn onClick={() => actions.setMentionStatus(m.id, m.status === 'nova' ? 'triada' : 'descartada')}>{m.status === 'nova' ? 'Triar' : 'Descartar'}</Btn>
                      </>
                    )}
                  </td>
                </tr>
                {open && (
                  <tr key={m.id + 'd'} style={{ background: C.panel2 }}>
                    <td />
                    <td colSpan={8} className="py-3 text-xs space-y-2">
                      <div><span style={{ color: C.muted }}>Resumo da IA:</span> {m.text}</div>
                      <div><span style={{ color: C.muted }}>Link (fictício):</span> {m.url} · <span style={{ color: C.muted }}>Alcance estimado:</span> {m.reach.toLocaleString('pt-BR')} · <span style={{ color: C.muted }}>Captura da página guardada como evidência</span></div>
                      <div className="flex items-center gap-2">
                        <span style={{ color: C.muted }}>Corrigir classificação:</span>
                        <select className={sel} style={selStyle} value={m.theme} onChange={(e) => actions.correct(m.id, { theme: e.target.value })}>{THEMES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
                        {(['pos', 'neu', 'neg'] as Sentiment[]).map((x) => (
                          <Btn key={x} kind={m.sentiment === x ? 'primary' : 'ghost'} onClick={() => actions.correct(m.id, { sentiment: x })}>{SENT[x].label}</Btn>
                        ))}
                        <span style={{ color: C.muted }}>A correção fica registrada e entra no conjunto de treino.</span>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
      {!list.length && <p className="text-sm py-6 text-center" style={{ color: C.muted }}>Nada por aqui com esses filtros.</p>}
    </Panel>
  );
}
