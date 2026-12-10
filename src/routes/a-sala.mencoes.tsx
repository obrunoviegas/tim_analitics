import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { CITIES, THEMES, themeName, type Sentiment } from '@/sala/data';
import { actions, fmtAgo, severityFor, useSala } from '@/sala/store';
import { Btn, C, Panel, SENT, SentPill, SevPill } from '@/sala/ui';

export const Route = createFileRoute('/a-sala/mencoes')({ component: Inbox });

const sel = 'rounded-md px-2 py-2 sm:py-1.5 text-base sm:text-xs border outline-none';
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
        <div className="grid grid-cols-2 gap-2 w-full sm:flex sm:flex-wrap sm:items-center lg:w-auto">
          <input placeholder="Buscar" value={q} onChange={(e) => setQ(e.target.value)} className={sel + ' col-span-2'} style={selStyle} />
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
      <ul className="-mx-1">
        {list.map((m) => {
          const sev = severityFor(m);
          const open = openId === m.id;
          return (
            <li key={m.id} className="border-t px-1 py-3" style={{ borderColor: C.border }}>
              <div className="flex flex-col md:flex-row md:items-start gap-3">
                <button className="flex-1 min-w-0 text-left" onClick={() => setOpenId(open ? null : m.id)} aria-expanded={open}>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs" style={{ color: C.muted }}>
                    <span className="tabular-nums">há {fmtAgo(m.at, s.now)}</span>·
                    <span className="font-semibold" style={{ color: C.text2 }}>{m.source.name}</span>
                    {m.source.type === 'rede' && <span>{m.author}</span>}·
                    <span>{m.city}</span>·
                    <span>{themeName(m.theme)}{m.corrected && <span style={{ color: C.accent }}> ✎</span>}</span>
                    <span className="hidden sm:inline">· relevância {m.relevance}</span>
                  </div>
                  <div className="font-semibold mt-1 leading-snug">{m.title}</div>
                  {m.source.type === 'imprensa' && <div className="text-sm mt-0.5 line-clamp-2" style={{ color: C.muted }}>{m.text}</div>}
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <SentPill s={m.sentiment} />
                    <span className="text-[11px]" style={{ color: C.muted }}>{Math.round(m.confidence * 100)}% de confiança da IA</span>
                    {sev && <SevPill s={sev} />}
                  </div>
                </button>
                <div className="flex flex-wrap gap-1.5 md:justify-end md:w-[260px] shrink-0">
                  {m.status === 'caso' ? (
                    <Btn onClick={() => nav({ to: '/a-sala/casos', search: { id: m.caseId } })}>Ver caso</Btn>
                  ) : (
                    <>
                      <Btn kind="primary" onClick={() => { const id = actions.openCase(m.id); nav({ to: '/a-sala/casos', search: { id } }); }}>Abrir caso</Btn>
                      <Btn kind="ok" onClick={() => actions.setMentionStatus(m.id, 'positiva')}>Pauta +</Btn>
                      <Btn onClick={() => actions.setMentionStatus(m.id, m.status === 'nova' ? 'triada' : 'descartada')}>{m.status === 'nova' ? 'Triar' : 'Descartar'}</Btn>
                    </>
                  )}
                </div>
              </div>
              {open && (
                <div className="mt-3 rounded-xl p-3 text-xs space-y-2" style={{ background: C.panel2 }}>
                  <div><span style={{ color: C.muted }}>Resumo da IA:</span> {m.text}</div>
                  <div className="break-all"><span style={{ color: C.muted }}>Link (fictício):</span> {m.url}</div>
                  <div><span style={{ color: C.muted }}>Alcance estimado:</span> {m.reach.toLocaleString('pt-BR')} · <span style={{ color: C.muted }}>Captura da página guardada como evidência</span></div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span style={{ color: C.muted }}>Corrigir classificação:</span>
                    <select className={sel} style={selStyle} value={m.theme} onChange={(e) => actions.correct(m.id, { theme: e.target.value })}>{THEMES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
                    {(['pos', 'neu', 'neg'] as Sentiment[]).map((x) => (
                      <Btn key={x} kind={m.sentiment === x ? 'primary' : 'ghost'} onClick={() => actions.correct(m.id, { sentiment: x })}>{SENT[x].label}</Btn>
                    ))}
                  </div>
                  <div style={{ color: C.muted }}>A correção fica registrada e entra no conjunto de treino.</div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {!list.length && <p className="text-sm py-6 text-center" style={{ color: C.muted }}>Nada por aqui com esses filtros.</p>}
    </Panel>
  );
}
