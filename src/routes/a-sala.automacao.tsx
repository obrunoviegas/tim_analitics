import { createFileRoute } from '@tanstack/react-router';
import { COMMENT_LIBRARY } from '@/sala/data';
import { actions, fmtAgo, fmtTime, useSala, type Level, type Piece, type PieceStatus } from '@/sala/store';
import { Btn, C, Panel, Pill } from '@/sala/ui';

export const Route = createFileRoute('/a-sala/automacao')({ component: Automacao });

const LEVELS: { id: Level; label: string; desc: string }[] = [
  { id: 'A0', label: 'A0 · Manual', desc: 'IA cria, pessoa posta' },
  { id: 'A1', label: 'A1 · Aprovação por peça', desc: 'Cliente aprova cada peça; sistema posta' },
  { id: 'A2', label: 'A2 · Aprovação por modelo', desc: 'Modelo aprovado uma vez; social media revisa; sistema posta' },
  { id: 'A3', label: 'A3 · Resposta a comentários', desc: 'Só dúvidas, com biblioteca aprovada' },
];

const COLS: { status: PieceStatus; label: string }[] = [
  { status: 'Em revisão', label: 'Em revisão (social media)' },
  { status: 'Aprovado', label: 'Aguardando cliente' },
  { status: 'Agendado', label: 'Agendado' },
  { status: 'Postado', label: 'Postado' },
];

const ACCOUNTS = [
  { net: 'Instagram', handle: '@secretaria.ficticia', ok: true, exp: '52 dias' },
  { net: 'Facebook', handle: 'Secretaria (página fictícia)', ok: true, exp: '52 dias' },
  { net: 'X', handle: '@secretaria_fic', ok: true, exp: 'plano pago da API' },
  { net: 'YouTube', handle: 'Canal do programa', ok: false, exp: 'fase 3' },
  { net: 'LinkedIn', handle: '—', ok: false, exp: 'fase 3' },
  { net: 'TikTok', handle: '—', ok: false, exp: 'fase 3' },
];

function CardPreview({ p }: { p: Piece }) {
  if (!p.card) return null;
  return (
    <div className="rounded-lg p-3 mb-2 aspect-[4/3] flex flex-col justify-between text-white" style={{ background: 'linear-gradient(140deg,#6a3399,#45206b)' }}>
      <div className="text-[9px] tracking-[0.18em] font-black" style={{ color: C.accent2 }}>{p.card.kicker}</div>
      <div>
        <div className="text-[14px] font-black leading-tight">{p.card.headline}</div>
        <div className="text-[11px] mt-1 leading-snug" style={{ color: '#eadff6' }}>{p.card.value}</div>
      </div>
      <div className="flex justify-between items-center text-[9px]" style={{ color: '#d8c9ec' }}>
        <span>{p.card.city}</span>
        <span className="h-1.5 w-8 rounded-full" style={{ background: C.accent2 }} />
      </div>
    </div>
  );
}

function Automacao() {
  const s = useSala();
  const role = s.role;
  return (
    <div className="space-y-4">
      {s.paused && (
        <div className="rounded-lg px-4 py-3 text-sm font-semibold border" style={{ background: C.soft, borderColor: C.accent, color: C.accent }}>
          Pausa geral ativa: nenhuma peça será postada e as respostas automáticas estão suspensas até você retomar.
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Panel title="Níveis de automação por tipo de peça" className="lg:col-span-2">
          <table className="w-full text-sm">
            <tbody>
              {Object.entries(s.levels).map(([k, v]) => (
                <tr key={k} className="border-t" style={{ borderColor: C.border }}>
                  <td className="py-2">{k}</td>
                  <td className="text-right">
                    <div className="inline-flex gap-1">
                      {LEVELS.filter((l) => (k === 'Resposta a comentário' ? l.id === 'A0' || l.id === 'A3' : l.id !== 'A3')).map((l) => (
                        <Btn key={l.id} kind={v === l.id ? 'primary' : 'ghost'} title={l.desc} disabled={role !== 'Coordenação editorial'} onClick={() => actions.setLevel(k, l.id)}>{l.id}</Btn>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
            {LEVELS.map((l) => <div key={l.id} className="text-[11px]" style={{ color: C.muted }}><b style={{ color: C.text }}>{l.label}</b><br />{l.desc}</div>)}
          </div>
        </Panel>
        <Panel title="Contas oficiais conectadas">
          <ul className="space-y-1.5 text-sm">
            {ACCOUNTS.map((a) => (
              <li key={a.net} className="flex items-center gap-2">
                <span className="w-20">{a.net}</span>
                <span className="flex-1 text-xs truncate" style={{ color: C.muted }}>{a.handle}</span>
                {a.ok ? <Pill color={C.pos}>conectada · {a.exp}</Pill> : <Pill color={C.muted}>{a.exp}</Pill>}
              </li>
            ))}
          </ul>
          <p className="text-[11px] mt-2" style={{ color: C.muted }}>Só APIs oficiais. Limite: 6 posts/dia por conta, 20 respostas/hora.</p>
        </Panel>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {COLS.map((col) => {
          const ps = s.pieces.filter((p) => p.status === col.status).sort((a, b) => (col.status === 'Postado' ? (b.postedAt ?? 0) - (a.postedAt ?? 0) : (a.scheduledAt ?? 0) - (b.scheduledAt ?? 0)));
          return (
            <Panel key={col.status} title={`${col.label} · ${ps.length}`}>
              <div className="space-y-3 max-h-[560px] overflow-auto pr-1">
                {ps.slice(0, 20).map((p) => (
                  <div key={p.id} className="rounded-lg border p-3 text-xs" style={{ borderColor: C.border, background: C.panel2 }}>
                    <div className="flex items-center gap-2 mb-2">
                      <b>{p.channel}</b>
                      <Pill color={C.accent}>{p.level}</Pill>
                      <span className="ml-auto" style={{ color: C.muted }}>
                        {p.status === 'Postado' && p.postedAt ? `postado ${fmtTime(p.postedAt)}` : p.scheduledAt ? `${p.scheduledAt < s.now ? 'agora' : 'às ' + fmtTime(p.scheduledAt)}` : ''}
                      </span>
                    </div>
                    <CardPreview p={p} />
                    <p className="line-clamp-4 whitespace-pre-line" style={{ color: C.text2 }}>{p.text}</p>
                    <div className="text-[10px] mt-2" style={{ color: C.muted }}>Origem: {p.origin}{p.approvedBy ? ` · Autorizado por: ${p.approvedBy}` : ''}{p.attempts ? ` · ${p.attempts} nova tentativa` : ''}</div>
                    {p.metrics && (
                      <div className="grid grid-cols-4 gap-1 mt-2 text-center">
                        {[['Alcance', p.metrics.reach], ['Curtidas', p.metrics.likes], ['Coment.', p.metrics.comments], ['Compart.', p.metrics.shares]].map(([k, v]) => (
                          <div key={k as string}><div className="font-semibold tabular-nums">{(v as number).toLocaleString('pt-BR')}</div><div className="text-[9px]" style={{ color: C.muted }}>{k}</div></div>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-1 mt-2">
                      {p.status === 'Em revisão' && <Btn kind="primary" disabled={role === 'Aprovador do cliente'} onClick={() => actions.reviewPiece(p.id)}>{p.level === 'A2' ? 'Revisado · agendar' : 'Revisado · enviar ao cliente'}</Btn>}
                      {p.status === 'Aprovado' && <Btn kind="ok" disabled={role !== 'Aprovador do cliente'} onClick={() => actions.approvePiece(p.id)}>Aprovar (cliente)</Btn>}
                      {p.status === 'Agendado' && <Btn onClick={() => actions.postNow(p.id)} disabled={s.paused}>Postar agora</Btn>}
                    </div>
                  </div>
                ))}
                {!ps.length && <p className="text-xs" style={{ color: C.muted }}>{col.status === 'Em revisão' ? 'Vá em "Fatos e pautas" e clique em "Criar peças".' : 'Vazio.'}</p>}
              </div>
            </Panel>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-4">
        <Panel title="Comentários nas contas oficiais · respostas automáticas (A3)">
          <ul className="space-y-2.5 max-h-80 overflow-auto">
            {s.replies.map((r) => (
              <li key={r.id} className="text-sm border-b pb-2" style={{ borderColor: C.border }}>
                <div className="text-[11px]" style={{ color: C.muted }}>{r.author} · há {fmtAgo(r.at, s.now)}</div>
                <div>{r.comment}</div>
                {r.reply ? (
                  <div className="text-xs mt-1 pl-3 border-l-2" style={{ borderColor: C.pos, color: '#166534' }}>Resposta automática: {r.reply}</div>
                ) : (
                  <div className="text-xs mt-1" style={{ color: C.accent }}>Encaminhado à caixa de entrada (negativo, pausa ativa ou nível A0)</div>
                )}
              </li>
            ))}
            {!s.replies.length && <li className="text-xs" style={{ color: C.muted }}>Aguardando comentários…</li>}
          </ul>
        </Panel>
        <Panel title="Biblioteca de respostas aprovadas">
          <ul className="space-y-2 text-xs">
            {COMMENT_LIBRARY.map((l) => <li key={l.id}><b>{l.when}</b><div style={{ color: C.muted }}>{l.text}</div></li>)}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
