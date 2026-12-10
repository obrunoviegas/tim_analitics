import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { themeName } from '@/sala/data';
import { actions, fmtAgo, fmtLeft, fmtTime, useSala, type CaseState } from '@/sala/store';
import { Btn, C, Panel, SentPill, SevPill } from '@/sala/ui';

export const Route = createFileRoute('/a-sala/casos')({
  validateSearch: (s: Record<string, unknown>): { id?: string } => ({ id: typeof s.id === 'string' ? s.id : undefined }),
  component: Casos,
});

const FLOW: CaseState[] = ['Novo', 'Em análise', 'Minuta', 'Checagem', 'Aprovação do cliente', 'Pronto para publicar', 'Publicado', 'Encerrado'];

function Casos() {
  const s = useSala();
  const { id } = Route.useSearch();
  const nav = useNavigate();
  const sel = s.cases.find((c) => c.id === id) ?? s.cases[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] xl:grid-cols-[360px_1fr] gap-4 h-full">
      <div className={id ? 'hidden lg:block' : ''}>
      <Panel title={`Casos · ${s.cases.length}`}>
        <ul className="space-y-1 -mx-2">
          {s.cases.map((c) => (
            <li key={c.id}>
              <button
                onClick={() => nav({ to: '/a-sala/casos', search: { id: c.id } })}
                className="w-full text-left rounded-lg px-3 py-2.5 hover:bg-black/[0.03]"
                style={c.id === sel?.id ? { background: C.soft, outline: `1px solid ${C.accent}55` } : {}}
              >
                <div className="flex items-center gap-2 text-[11px]">
                  <span style={{ color: C.muted }}>{c.code}</span>
                  <SevPill s={c.severity} />
                  <span className="ml-auto tabular-nums" style={{ color: c.state === 'Encerrado' || c.state === 'Publicado' ? C.muted : c.deadline - s.now < 6 * 3600_000 ? C.neg : C.text }}>
                    {c.state === 'Encerrado' || c.state === 'Publicado' ? c.state : fmtLeft(c.deadline, s.now)}
                  </span>
                </div>
                <div className="text-sm mt-0.5 line-clamp-2">{c.title}</div>
                <div className="text-[11px] mt-0.5" style={{ color: C.muted }}>{c.state} · {themeName(c.theme)} · {c.city}</div>
              </button>
            </li>
          ))}
        </ul>
      </Panel>
      </div>
      {sel ? (
        <div className={id ? '' : 'hidden lg:block'}>
          {id && <button className="lg:hidden mb-3 text-sm font-bold" style={{ color: C.accent }} onClick={() => nav({ to: '/a-sala/casos', search: {} })}>← Todos os casos</button>}
          <Detail key={sel.id} caseId={sel.id} />
        </div>
      ) : <Panel><p style={{ color: C.muted }}>Abra um caso pela caixa de entrada.</p></Panel>}
    </div>
  );
}

function Detail({ caseId }: { caseId: string }) {
  const s = useSala();
  const c = s.cases.find((x) => x.id === caseId)!;
  const ms = s.mentions.filter((m) => c.mentionIds.includes(m.id));
  const facts = s.facts.filter((f) => c.draft?.factIds.includes(f.id));
  const [note, setNote] = useState('');
  const stepIdx = FLOW.indexOf(c.state);
  const allChecked = !!c.draft && c.draft.factIds.length > 0 && c.draft.factIds.every((f) => c.draft!.checked[f]);
  const isJ = s.role === 'Jornalista' || s.role === 'Coordenação editorial';
  const isClient = s.role === 'Aprovador do cliente';
  const pieces = s.pieces.filter((p) => p.caseId === c.id);
  const frac = (s.now - c.createdAt) / (c.deadline - c.createdAt);

  return (
    <div className="space-y-4 min-w-0">
      <Panel>
        <div className="flex flex-wrap items-start gap-3 sm:gap-4">
          <div className="flex-1 min-w-[220px]">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs" style={{ color: C.muted }}>
              <span className="whitespace-nowrap">{c.code}</span> <SevPill s={c.severity} /> <span>{themeName(c.theme)} · {c.city}</span> <span>dono: {c.owner}</span>
            </div>
            <h2 className="text-lg font-semibold mt-1">{c.title}</h2>
          </div>
          <div className="text-right">
            <div className="text-[11px] uppercase" style={{ color: C.muted }}>Prazo de 24 h</div>
            <div className="text-2xl font-bold tabular-nums" style={{ color: frac > 0.75 ? C.neg : C.text }}>{c.state === 'Encerrado' || c.state === 'Publicado' ? '—' : fmtLeft(c.deadline, s.now)}</div>
          </div>
        </div>
        <ol className="flex mt-4 gap-1 overflow-x-auto pb-1">
          {FLOW.map((st, i) => (
            <li key={st} className="flex-1 min-w-[64px]">
              <div className="h-1.5 rounded-full" style={{ background: i <= stepIdx ? C.accent : C.track }} />
              <div className="text-[10px] mt-1" style={{ color: i === stepIdx ? C.accent : C.muted }}>{st}</div>
            </li>
          ))}
        </ol>
      </Panel>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-4">
        <div className="space-y-4 min-w-0">
          <Panel
            title="Minuta de resposta"
            right={
              <div className="flex gap-2">
                {(c.state === 'Novo' || c.state === 'Em análise' || c.state === 'Minuta') && (
                  <Btn kind="primary" onClick={() => actions.generateDraft(c.id)} disabled={!isJ}><Sparkles size={12} className="inline" /> {c.draft ? 'Gerar nova versão' : 'Gerar minuta com IA'}</Btn>
                )}
                {c.state === 'Minuta' && <Btn onClick={() => actions.toChecking(c.id)} disabled={!isJ}>Enviar para checagem</Btn>}
              </div>
            }
          >
            {c.draft ? (
              <>
                <div className="text-[11px] mb-2" style={{ color: C.muted }}>Versão {c.draft.version} · gerada por IA (simulada) a partir da menção e do banco de fatos · editável</div>
                <textarea
                  value={c.draft.text}
                  onChange={(e) => actions.editDraft(c.id, e.target.value)}
                  disabled={c.state !== 'Minuta' || !isJ}
                  className="w-full h-56 rounded-lg p-3 text-sm border outline-none leading-relaxed"
                  style={{ background: C.bg, borderColor: C.border, color: C.text }}
                />
              </>
            ) : (
              <p className="text-sm" style={{ color: C.muted }}>Nenhuma minuta ainda. A IA escreve um rascunho usando os fatos cadastrados do tema; o jornalista confere cada dado antes de seguir.</p>
            )}
          </Panel>

          {c.draft && (
            <Panel title="Checagem de fatos · cada dado precisa de fonte">
              <ul className="space-y-2">
                {facts.map((f, i) => (
                  <li key={f.id} className="flex items-start gap-3 text-sm">
                    <input
                      type="checkbox"
                      className="mt-1 accent-purple-700"
                      checked={!!c.draft!.checked[f.id]}
                      disabled={c.state !== 'Checagem' || !isJ}
                      onChange={(e) => actions.checkFact(c.id, f.id, e.target.checked)}
                    />
                    <div>
                      <div><b>[fato {i + 1}]</b> {f.title}: {f.value}</div>
                      <div className="text-[11px]" style={{ color: C.muted }}>Fonte: {f.source} · {f.date}</div>
                    </div>
                  </li>
                ))}
                {!facts.length && <li className="text-sm" style={{ color: C.neg }}>Sem fatos cadastrados para este tema: a minuta tem item "a confirmar" e não pode ir para aprovação.</li>}
              </ul>
              {c.state === 'Checagem' && (
                <div className="mt-3 flex items-center gap-3">
                  <Btn kind="primary" disabled={!allChecked || !isJ} onClick={() => actions.toClient(c.id)}><Check size={12} className="inline" /> Fatos conferidos · enviar ao cliente</Btn>
                  {!allChecked && <span className="text-[11px]" style={{ color: C.muted }}>Marque todos os fatos para liberar.</span>}
                </div>
              )}
            </Panel>
          )}

          {c.state === 'Aprovação do cliente' && (
            <Panel title="Aprovação do cliente">
              {!isClient && <p className="text-xs mb-2" style={{ color: C.accent }}>Troque o perfil para "Aprovador do cliente" (menu à esquerda) para aprovar ou devolver.</p>}
              <div className="flex flex-wrap gap-2">
                <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Comentário (opcional)" className="flex-1 min-w-[200px] rounded-md px-3 py-2 text-base sm:text-sm border outline-none" style={{ background: C.bg, borderColor: C.border, color: C.text }} />
                <Btn kind="ok" disabled={!isClient} onClick={() => actions.clientDecision(c.id, true, note)}>Aprovar e agendar postagem</Btn>
                <Btn kind="danger" disabled={!isClient} onClick={() => actions.clientDecision(c.id, false, note)}>Devolver</Btn>
              </div>
              <p className="text-[11px] mt-2" style={{ color: C.muted }}>Aprovando, a resposta entra na fila de postagem automática (nível A1) para Instagram e Facebook oficiais.</p>
            </Panel>
          )}

          {pieces.length > 0 && (
            <Panel title="Postagem">
              <ul className="space-y-1 text-sm">
                {pieces.map((p) => (
                  <li key={p.id} className="flex flex-wrap gap-x-3 gap-y-0.5">
                    <span className="w-24">{p.channel}</span>
                    <span style={{ color: p.status === 'Postado' ? C.pos : C.accent }}>{p.status}</span>
                    <span style={{ color: C.muted }}>{p.postedAt ? `às ${fmtTime(p.postedAt)}` : p.scheduledAt ? `agendado ${fmtTime(p.scheduledAt)}` : ''}</span>
                    <span className="w-full sm:w-auto sm:ml-auto text-[11px]" style={{ color: C.muted }}>Autorizado por: {p.approvedBy}</span>
                  </li>
                ))}
              </ul>
              {c.state === 'Publicado' && (
                <div className="mt-3"><Btn onClick={() => actions.closeCase(c.id, 'repercussão estabilizada')}>Encerrar caso</Btn></div>
              )}
            </Panel>
          )}
        </div>

        <div className="space-y-4">
          <Panel title="Menções do caso">
            <ul className="space-y-3">
              {ms.map((m) => (
                <li key={m.id} className="text-sm">
                  <div className="text-[11px] flex gap-2" style={{ color: C.muted }}>{m.source.name} · há {fmtAgo(m.at, s.now)} <span className="ml-auto"><SentPill s={m.sentiment} /></span></div>
                  <div>{m.title}</div>
                  <div className="text-xs" style={{ color: C.muted }}>{m.text}</div>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Histórico">
            <ul className="space-y-2 text-xs">
              {[...c.history].reverse().map((h, i) => (
                <li key={i}><span className="tabular-nums" style={{ color: C.muted }}>{fmtTime(h.at)}</span> · <b>{h.who}</b>: {h.what}</li>
              ))}
            </ul>
          </Panel>
          {c.state !== 'Encerrado' && c.state !== 'Publicado' && (
            <Btn onClick={() => actions.closeCase(c.id, 'sem necessidade de resposta (justificado)')} className="w-full">Encerrar sem resposta</Btn>
          )}
        </div>
      </div>
    </div>
  );
}
