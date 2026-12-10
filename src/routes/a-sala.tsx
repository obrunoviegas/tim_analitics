import { createFileRoute, Link, Outlet, useRouterState } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard, Inbox, FolderKanban, BookCheck, Send, Radar, FileBarChart, Tv,
  Play, Pause, RotateCcw, Flame, OctagonPause, Menu, X,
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
  const [menu, setMenu] = useState(false);
  const path = useRouterState({ select: (r) => r.location.pathname });
  useEffect(() => setMenu(false), [path]);
  return (
    <div className="min-h-screen lg:flex" style={{ background: C.bg, color: C.text, fontFamily: 'Lato, system-ui, sans-serif' }}>
      {menu && <div className="fixed inset-0 z-40 bg-black/30 lg:hidden" onClick={() => setMenu(false)} />}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] border-r flex flex-col transition-transform lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:translate-x-0 lg:z-auto ${menu ? 'translate-x-0' : '-translate-x-full'}`}
        style={{ borderColor: C.border, background: C.panel }}
      >
        <button className="absolute right-3 top-4 p-2 lg:hidden" onClick={() => setMenu(false)} aria-label="Fechar menu"><X size={20} /></button>
        <div className="px-5 pt-5 pb-4">
          <div className="text-[11px] tracking-[0.25em] uppercase" style={{ color: C.accent }}>Pibonate</div>
          <div className="text-[26px] font-black italic leading-none mt-1" style={{ color: C.accent }}>{PRODUCT_NAME}</div>
          <div className="text-[11px] mt-1" style={{ color: C.muted }}>{CLIENT_NAME}</div>
        </div>
        <nav className="flex-1 px-2 space-y-0.5 overflow-auto">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: 'exact' in n }}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 lg:py-2 text-sm transition-colors hover:bg-black/[0.03]"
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
        <div className="px-4 sm:px-6 py-1.5 text-[11px] text-center font-medium" style={{ background: '#fff6d6', color: '#6b5200' }}>
          Simulação com dados fictícios. Veículos, perfis, pessoas e números são inventados; nada é coletado nem postado de verdade.
        </div>
        <header className="sticky top-0 z-30 flex flex-wrap items-center gap-2 sm:gap-3 px-3 sm:px-6 py-2.5 sm:py-3 border-b" style={{ borderColor: C.border, background: C.panel }}>
          <button className="lg:hidden p-2 -ml-1 rounded-lg hover:bg-black/[0.04]" onClick={() => setMenu(true)} aria-label="Abrir menu"><Menu size={20} /></button>
          <span className="lg:hidden text-lg font-black italic mr-1" style={{ color: C.accent }}>{PRODUCT_NAME}</span>
          <span className="flex items-center gap-2 text-xs" style={{ color: C.muted }}>
            <span className="relative flex h-2.5 w-2.5">
              {s.running && <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: C.pos }} />}
              <span className="relative inline-flex rounded-full h-2.5 w-2.5" style={{ background: s.running ? C.pos : C.muted }} />
            </span>
            <span className="hidden sm:inline">{s.running ? 'Coleta ativa' : 'Coleta pausada'} · </span>{new Date(s.now).toLocaleTimeString('pt-BR')}
          </span>
          <div className="flex-1" />
          <label className="text-xs hidden md:flex items-center gap-2" style={{ color: C.muted }}>
            Ritmo
            <input type="range" min={2} max={60} value={s.speed} onChange={(e) => actions.setSpeed(+e.target.value)} />
            <span className="tabular-nums w-16">{s.speed}/min</span>
          </label>
          <div className="flex gap-1.5 sm:gap-2 w-full sm:w-auto">
            <Btn onClick={actions.toggleRun} title={s.running ? 'Pausar coleta' : 'Retomar coleta'}>{s.running ? <Pause size={13} className="inline" /> : <Play size={13} className="inline" />}<span className="hidden xl:inline"> {s.running ? 'Pausar coleta' : 'Retomar coleta'}</span></Btn>
            <Btn kind="danger" onClick={actions.simulateCrisis} title="Injeta uma rajada de menções negativas sobre um mesmo tema e município"><Flame size={13} className="inline" /> Simular crise</Btn>
            <Btn kind={s.paused ? 'primary' : 'ghost'} onClick={actions.togglePause} title="Interrompe toda a fila de postagens"><OctagonPause size={13} className="inline" /> {s.paused ? 'Pausadas' : 'Pausa geral'}</Btn>
            <Btn onClick={actions.reset} title="Recomeçar a simulação"><RotateCcw size={13} className="inline" /></Btn>
          </div>
        </header>
        <main className="flex-1 min-h-0 p-3 sm:p-5 xl:p-6">
          <Outlet />
        </main>
      </div>

      <div className="fixed right-3 left-3 sm:left-auto bottom-3 sm:right-4 sm:bottom-4 space-y-2 sm:w-96 z-50 pointer-events-none">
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
