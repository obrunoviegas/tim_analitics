import { createFileRoute, Link, Outlet } from '@tanstack/react-router';
import {
  LayoutDashboard, Inbox, FolderKanban, BookCheck, Send, Radar, FileBarChart, Tv,
  Play, Pause, RotateCcw, Flame, OctagonPause,
} from 'lucide-react';
import { CLIENT_NAME, PRODUCT_NAME } from '@/sala/data';
import { actions, ROLES, useSala, type Role } from '@/sala/store';
import { Btn, C, ClientOnly, SEV } from '@/sala/ui';

export const Route = createFileRoute('/a-sala')({
  head: () => ({ meta: [{ title: `${PRODUCT_NAME} · simulação` }] }),
  component: () => (
    <ClientOnly>
      <Shell />
    </ClientOnly>
  ),
});

const NAV = [
  { to: '/a-sala', label: 'Painel', icon: LayoutDashboard, exact: true },
  { to: '/a-sala/mencoes', label: 'Caixa de entrada', icon: Inbox },
  { to: '/a-sala/casos', label: 'Casos e respostas', icon: FolderKanban },
  { to: '/a-sala/fatos', label: 'Fatos e pautas', icon: BookCheck },
  { to: '/a-sala/automacao', label: 'Criação e postagem', icon: Send },
  { to: '/a-sala/radar', label: 'Radar de risco', icon: Radar },
  { to: '/a-sala/relatorio', label: 'Relatório e auditoria', icon: FileBarChart },
] as const;

function Shell() {
  const s = useSala();
  const novas = s.mentions.filter((m) => m.status === 'nova').length;
  const abertos = s.cases.filter((c) => c.state !== 'Encerrado').length;
  return (
    <div className="min-h-screen flex" style={{ background: C.bg, color: C.text, fontFamily: 'Lato, system-ui, sans-serif' }}>
      <aside className="w-60 shrink-0 border-r flex flex-col" style={{ borderColor: C.border, background: C.panel }}>
        <div className="px-5 pt-5 pb-4">
          <div className="text-[11px] tracking-[0.25em] uppercase" style={{ color: C.accent }}>Pibonate</div>
          <div className="text-[26px] font-black italic leading-none mt-1" style={{ color: C.accent }}>{PRODUCT_NAME}</div>
          <div className="text-[11px] mt-1" style={{ color: C.muted }}>{CLIENT_NAME}</div>
        </div>
        <nav className="flex-1 px-2 space-y-0.5">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: 'exact' in n }}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-black/[0.03]"
              activeProps={{ style: { background: C.soft, color: C.accent, fontWeight: 700 } }}
              inactiveProps={{ style: { color: C.text } }}
            >
              <n.icon size={16} />
              <span className="flex-1">{n.label}</span>
              {n.label === 'Caixa de entrada' && novas > 0 && <span className="text-[10px] rounded-full px-1.5 py-0.5" style={{ background: C.neg, color: 'white' }}>{novas}</span>}
              {n.label === 'Casos e respostas' && abertos > 0 && <span className="text-[10px] rounded-full px-1.5 py-0.5" style={{ background: C.track }}>{abertos}</span>}
            </Link>
          ))}
          {import.meta.env.VITE_STATIC ? (
            <Link to="/telao" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-black/[0.03] mt-3 border" style={{ borderColor: C.border, color: C.text }}>
              <Tv size={16} /> Modo sala (4 telas)
            </Link>
          ) : (
            <a href="/telao" onClick={(e) => { e.preventDefault(); window.open('/telao', 'sala-telao'); }} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-black/[0.03] mt-3 border" style={{ borderColor: C.border }}>
              <Tv size={16} /> Modo sala (4 telas)
            </a>
          )}
        </nav>
        <div className="p-4 border-t text-[11px] space-y-2" style={{ borderColor: C.border, color: C.muted }}>
          <label className="block">
            Ver como
            <select
              value={s.role}
              onChange={(e) => actions.setRole(e.target.value as Role)}
              className="mt-1 w-full rounded-md px-2 py-1.5 text-xs border outline-none"
              style={{ background: C.bg, borderColor: C.border, color: C.text }}
            >
              {ROLES.map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
          <p>Fase 1 do canal: Leonardo Simonini e Tiago Pinheiro acumulam os papéis da equipe.</p>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <div className="px-6 py-1.5 text-[11px] text-center font-medium" style={{ background: '#fff6d6', color: '#6b5200' }}>
          Simulação com dados fictícios. Veículos, perfis, pessoas e números são inventados; nada é coletado nem postado de verdade.
        </div>
        <header className="flex items-center gap-3 px-6 py-3 border-b" style={{ borderColor: C.border, background: C.panel }}>
          <span className="flex items-center gap-2 text-xs" style={{ color: C.muted }}>
            <span className="relative flex h-2.5 w-2.5">
              {s.running && <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: C.pos }} />}
              <span className="relative inline-flex rounded-full h-2.5 w-2.5" style={{ background: s.running ? C.pos : C.muted }} />
            </span>
            {s.running ? 'Coleta ativa' : 'Coleta pausada'} · {new Date(s.now).toLocaleTimeString('pt-BR')}
          </span>
          <div className="flex-1" />
          <label className="text-xs flex items-center gap-2" style={{ color: C.muted }}>
            Ritmo
            <input type="range" min={2} max={60} value={s.speed} onChange={(e) => actions.setSpeed(+e.target.value)} />
            <span className="tabular-nums w-16">{s.speed}/min</span>
          </label>
          <Btn onClick={actions.toggleRun}>{s.running ? <Pause size={13} className="inline" /> : <Play size={13} className="inline" />} {s.running ? 'Pausar coleta' : 'Retomar coleta'}</Btn>
          <Btn kind="danger" onClick={actions.simulateCrisis} title="Injeta uma rajada de menções negativas sobre um mesmo tema e município"><Flame size={13} className="inline" /> Simular crise</Btn>
          <Btn kind={s.paused ? 'primary' : 'ghost'} onClick={actions.togglePause} title="Interrompe toda a fila de postagens"><OctagonPause size={13} className="inline" /> {s.paused ? 'Postagens pausadas' : 'Pausa geral'}</Btn>
          <Btn onClick={actions.reset} title="Recomeçar a simulação"><RotateCcw size={13} className="inline" /></Btn>
        </header>
        <main className="flex-1 min-h-0 p-6 overflow-auto">
          <Outlet />
        </main>
      </div>

      <div className="fixed right-4 bottom-4 space-y-2 w-96 z-50">
        {s.toasts.map((t) => (
          <div key={t.id} className="rounded-lg border px-4 py-3 text-sm shadow-xl" style={{ background: C.panel, borderColor: SEV[t.sev].color }}>
            <div className="text-[11px] font-bold mb-0.5" style={{ color: SEV[t.sev].color }}>ALERTA · notificação enviada à coordenação</div>
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
}
