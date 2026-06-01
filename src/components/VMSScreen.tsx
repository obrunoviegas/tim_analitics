import { useState, useEffect, useMemo, useRef } from 'react';
import {
  Menu, RefreshCw, ChevronLeft, Maximize, Monitor, Disc, Car,
  User, Bell, MoreHorizontal, AlertTriangle, Filter, FilterX,
  Video as VideoIcon, Play, Camera, PowerOff, Server,
  ChevronRight, ChevronDown, X, Search, Cctv
} from 'lucide-react';
import {
  VIDEOS, SECTORS, buildVideoUrl, isCameraOffline, type Video
} from '@/data';
import emiveLogo from '@/assets/emive-logo.png';

// ═══════════════════════════════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════════════════════════════
const LAYOUTS = [
  { id: 1, label: '1×1', cols: 1, rows: 1 },
  { id: 4, label: '2×2', cols: 2, rows: 2 },
  { id: 9, label: '3×3', cols: 3, rows: 3 },
  { id: 16, label: '4×4', cols: 4, rows: 4 },
];

const SELECT_BORDER = '#ff4500';
const OFFLINE_RED = '#dc3545';

// ═══════════════════════════════════════════════════════════
// TOP BAR
// ═══════════════════════════════════════════════════════════
function TopBar({ onExitVMS }: { onExitVMS?: () => void }) {
  return (
    <div
      className="h-12 flex items-center px-2 flex-shrink-0"
      style={{ background: '#1a1a1a', borderBottom: '1px solid #2a2a2a' }}
    >
      {/* Logo */}
      <div className="flex items-center px-3 py-1 mr-2">
        <img src={emiveLogo} alt="EMIVE IA" className="h-7 w-auto" />
      </div>

      {/* Center-left controls */}
      <div className="flex items-center gap-0.5 text-zinc-400">
        <IconBtn><Menu size={15} /></IconBtn>
        <IconBtn><RefreshCw size={14} /></IconBtn>
        <IconBtn><ChevronLeft size={15} /></IconBtn>
        <IconBtn><Maximize size={13} /></IconBtn>
        <button
          className="px-2 h-7 text-[11px] font-medium border rounded ml-1"
          style={{ borderColor: '#333', color: '#bbb' }}
        >
          PTZ
        </button>
        <select
          className="ml-1 h-7 text-[11px] px-2 rounded border outline-none"
          style={{ background: '#0f0f0f', borderColor: '#333', color: '#ccc' }}
          defaultValue="all"
        >
          <option value="all">Todos os eventos</option>
          <option value="alarm">Alarmes</option>
          <option value="motion">Movimento</option>
          <option value="ai">Analítico</option>
        </select>
      </div>

      <div className="flex-1" />

      {/* Right menus */}
      <div className="flex items-center gap-0.5 text-[11px] text-zinc-300">
        <MenuItem icon={Monitor}>Imagens</MenuItem>
        <MenuItem icon={Disc}>Gravações</MenuItem>
        <MenuItem icon={Car}>Veículos</MenuItem>
        <MenuItem icon={User}>Facial</MenuItem>
        <MenuItem icon={Bell}>Eventos</MenuItem>
        <MenuItem icon={MoreHorizontal}>Outros</MenuItem>

        <div className="mx-2 w-px h-5" style={{ background: '#2a2a2a' }} />

        <div className="flex items-center gap-1.5 px-2 h-7 rounded text-zinc-400">
          <User size={12} />
          <span>analitico@emive.com.br</span>
        </div>

      </div>
    </div>
  );
}

function IconBtn({ children }: { children: React.ReactNode }) {
  return (
    <button
      className="w-7 h-7 flex items-center justify-center rounded"
      style={{ transition: 'background 150ms' }}
      onMouseEnter={(e) => (e.currentTarget.style.background = '#252525')}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
    >
      {children}
    </button>
  );
}

function MenuItem({ icon: Icon, children }: { icon: any; children: React.ReactNode }) {
  return (
    <button
      className="flex items-center gap-1.5 px-2 h-7 rounded"
      style={{ transition: 'background 150ms' }}
      onMouseEnter={(e) => (e.currentTarget.style.background = '#252525')}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
    >
      <Icon size={12} className="text-zinc-500" />
      <span>{children}</span>
      <ChevronDown size={10} className="text-zinc-600" />
    </button>
  );
}

// ═══════════════════════════════════════════════════════════
// SIDEBAR
// ═══════════════════════════════════════════════════════════
function Sidebar({
  onCameraClick,
  query,
  setQuery,
}: {
  onCameraClick: (cam: Video) => void;
  query: string;
  setQuery: (q: string) => void;
}) {
  const [expanded, setExpanded] = useState<string[]>(SECTORS.map((s: any) => s.id));

  // Map of online status keyed by video id, computed once
  const onlineMap = useMemo(() => {
    const m: Record<string, boolean> = {};
    VIDEOS.forEach((v: any, i: number) => (m[v.id] = !isCameraOffline(i)));
    return m;
  }, []);

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SECTORS.map((s: any) => {
      let cams = VIDEOS.filter((v: any) => v.sector === s.id && onlineMap[v.id]);
      if (q) cams = cams.filter((v: any) => v.title.toLowerCase().includes(q));
      const onlineCount = cams.length;
      return { ...s, cameras: cams, onlineCount };
    });
  }, [query, onlineMap]);

  // Auto-expand all when searching
  useEffect(() => {
    if (query.trim()) setExpanded(SECTORS.map((s: any) => s.id));
  }, [query]);

  const toggle = (id: string) => {
    setExpanded((e) => (e.includes(id) ? e.filter((x) => x !== id) : [...e, id]));
  };

  return (
    <div
      className="w-[270px] flex-shrink-0 flex flex-col"
      style={{ background: '#1a1a1a', borderRight: '1px solid #2a2a2a' }}
    >
      {/* Top toolbar */}
      <div
        className="h-10 flex items-center gap-0.5 px-2 flex-shrink-0"
        style={{ background: '#151515', borderBottom: '1px solid #2a2a2a' }}
      >
        <IconBtn>
          <AlertTriangle size={13} className="text-yellow-500" />
        </IconBtn>
        <IconBtn>
          <Filter size={13} className="text-zinc-400" />
        </IconBtn>
        <IconBtn>
          <FilterX size={13} className="text-zinc-500" />
        </IconBtn>
        <IconBtn>
          <VideoIcon size={13} className="text-zinc-400" />
        </IconBtn>
        <IconBtn>
          <Play size={13} className="text-zinc-400" />
        </IconBtn>
        <div className="ml-auto text-[10px] font-mono text-zinc-600">
          {VIDEOS.length} cam.
        </div>
      </div>

      {/* Search */}
      <div className="px-2 py-2 flex-shrink-0" style={{ borderBottom: '1px solid #2a2a2a' }}>
        <div className="relative">
          <Search size={12} className="absolute top-1/2 left-2 -translate-y-1/2 text-zinc-600" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar câmeras..."
            className="w-full pl-7 pr-2 h-7 text-[11px] rounded outline-none"
            style={{
              background: '#0f0f0f',
              border: '1px solid #2a2a2a',
              color: '#ccc',
            }}
          />
        </div>
      </div>

      {/* Tree */}
      <div className="flex-1 overflow-y-auto py-1 vms-scroll">
        {grouped.map((g: any) => {
          const isOpen = expanded.includes(g.id);
          if (g.cameras.length === 0) return null;
          return (
            <div key={g.id} className="mb-0.5">
              <button
                onClick={() => toggle(g.id)}
                className="w-full flex items-center gap-1.5 px-2 py-2 text-left"
                style={{
                  background: isOpen
                    ? 'linear-gradient(90deg, rgba(0,229,255,0.12) 0%, rgba(0,229,255,0.03) 100%)'
                    : '#202020',
                  borderLeft: `3px solid ${isOpen ? '#00e5ff' : '#444'}`,
                  transition: 'background 150ms',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#2a2a2a')}
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = isOpen
                    ? 'linear-gradient(90deg, rgba(0,229,255,0.12) 0%, rgba(0,229,255,0.03) 100%)'
                    : '#202020')
                }
              >
                {isOpen ? (
                  <ChevronDown size={12} className="text-zinc-300" />
                ) : (
                  <ChevronRight size={12} className="text-zinc-400" />
                )}
                <Server size={13} style={{ color: isOpen ? '#00e5ff' : '#888' }} />
                <span
                  className="font-semibold uppercase tracking-wider text-[10.5px]"
                  style={{ color: isOpen ? '#fff' : '#d4d4d4' }}
                >
                  {g.label}
                </span>
                <span
                  className="ml-auto font-mono text-[9.5px] px-1.5 py-0.5 rounded"
                  style={{
                    background: '#0f0f0f',
                    color: isOpen ? '#00e5ff' : '#888',
                    border: '1px solid #2a2a2a',
                  }}
                >
                  {g.onlineCount}/{g.cameras.length}
                </span>
              </button>
              {isOpen &&
                g.cameras.map((cam: any) => {
                  const online = onlineMap[cam.id];
                  return (
                    <button
                      key={cam.id}
                      onClick={() => online && onCameraClick(cam)}
                      disabled={!online}
                      className={`w-full flex items-center gap-1.5 pl-7 pr-2 py-1 text-[10.5px] text-left ${
                        online ? 'cursor-pointer' : 'cursor-not-allowed'
                      }`}
                      style={{
                        color: online ? '#d0d0d0' : OFFLINE_RED,
                        transition: 'background 150ms',
                      }}
                      onMouseEnter={(e) => {
                        if (online) e.currentTarget.style.background = '#252525';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent';
                      }}
                      title={online ? 'Adicionar ao grid' : 'Câmera offline'}
                    >
                      {online ? (
                        <Camera size={11} className="text-zinc-500 flex-shrink-0" />
                      ) : (
                        <PowerOff size={11} className="flex-shrink-0" />
                      )}
                      <span className="truncate">{cam.title}</span>
                    </button>
                  );
                })}
            </div>
          );
        })}

        {grouped.every((g: any) => g.cameras.length === 0) && (
          <div className="text-[11px] text-zinc-600 text-center py-8 px-4">
            Nenhuma câmera encontrada
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// VIDEO SLOT
// ═══════════════════════════════════════════════════════════
function VideoSlot({
  video,
  isSelected,
  onSelect,
  onRemove,
  index,
}: {
  video: Video | null;
  isSelected: boolean;
  onSelect: () => void;
  onRemove: () => void;
  index: number;
}) {
  const sectorMeta = video ? SECTORS.find((s: any) => s.id === video.sector) : null;
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const ts = `${String(now.getDate()).padStart(2, '0')}-${String(
    now.getMonth() + 1
  ).padStart(2, '0')}-${now.getFullYear()} ${String(now.getHours()).padStart(
    2,
    '0'
  )}:${String(now.getMinutes()).padStart(2, '0')}:${String(
    now.getSeconds()
  ).padStart(2, '0')}`;

  const cameraName = video
    ? `EMIVE-IA — ${sectorMeta?.short} — ${video.title}`
    : `Slot ${index + 1}`;

  return (
    <div
      className="relative flex flex-col overflow-hidden cursor-pointer"
      onClick={onSelect}
      style={{
        background: '#000',
        outline: isSelected ? `2px solid ${SELECT_BORDER}` : '1px solid #2a2a2a',
        outlineOffset: isSelected ? '-2px' : '-1px',
      }}
    >
      {/* Slot header */}
      <div
        className="h-7 flex items-center justify-between px-2 flex-shrink-0"
        style={{ background: '#1a1a1a', borderBottom: '1px solid #2a2a2a' }}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          {video && (
            <span
              className="w-1.5 h-1.5 rounded-full flex-shrink-0"
              style={{ background: '#4ade80', boxShadow: '0 0 6px #4ade80' }}
            />
          )}
          <span
            className="text-[11px] truncate"
            style={{ color: video ? '#e0e0e0' : '#666' }}
            title={cameraName}
          >
            {cameraName}
          </span>
        </div>
        {video && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className="text-zinc-500 hover:text-zinc-200 flex-shrink-0"
            title="Fechar"
          >
            <X size={13} />
          </button>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 relative bg-black overflow-hidden">
        {video ? (
          <>
            <video
              key={video.id}
              src={buildVideoUrl(video.file)}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              className="absolute inset-0 w-full h-full object-cover"
            />
            {/* Overlays simulando VMS */}
            <div
              className="absolute top-1 left-1 px-1.5 py-0.5 font-mono text-[10px] flex items-center gap-1"
              style={{
                background: 'rgba(0,0,0,0.55)',
                color: '#fff',
              }}
            >
              <span
                className="rec-pulse w-1.5 h-1.5 rounded-full"
                style={{ background: '#ff3030' }}
              />
              REC
            </div>
            <div
              className="absolute top-1 right-1 px-1.5 py-0.5 font-mono text-[10px]"
              style={{
                background: 'rgba(0,0,0,0.55)',
                color: '#fff',
              }}
            >
              {ts}
            </div>
            <div
              className="absolute bottom-1 left-1 px-1.5 py-0.5 font-mono text-[9px]"
              style={{
                background: 'rgba(0,0,0,0.55)',
                color: '#9ad7ff',
              }}
            >
              CAM-{video.id.slice(1)} · 1920×1080 · H.265
            </div>
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
            <Cctv size={28} className="text-zinc-700" />
            <div className="text-[10.5px] text-zinc-600 font-mono tracking-wider">
              SEM SINAL
            </div>
            <div className="text-[9.5px] text-zinc-700">
              Clique numa câmera ao lado
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// LAYOUT SELECTOR
// ═══════════════════════════════════════════════════════════
function LayoutSelector({
  value,
  onChange,
}: {
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="flex items-center gap-0.5 p-0.5 rounded" style={{ background: '#0f0f0f' }}>
      {LAYOUTS.map((l) => (
        <button
          key={l.id}
          onClick={() => onChange(l.id)}
          className="px-2.5 h-6 text-[10px] font-mono font-semibold rounded"
          style={{
            background: value === l.id ? '#2a2a2a' : 'transparent',
            color: value === l.id ? '#fff' : '#888',
            transition: 'all 150ms',
          }}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// MAIN VMS SCREEN
// ═══════════════════════════════════════════════════════════
export default function VMSScreen({ onExitVMS }: { onExitVMS?: () => void }) {
  const [layoutSize, setLayoutSize] = useState(4);
  const [query, setQuery] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [slots, setSlots] = useState<(Video | null)[]>(() => {
    const initial: (Video | null)[] = new Array(4).fill(null);
    const featured = VIDEOS.filter((v: any) => v.featured && !isCameraOffline(VIDEOS.indexOf(v))).slice(0, 4);
    featured.forEach((v: any, i: number) => {
      initial[i] = v;
    });
    return initial;
  });

  // Resize slots when layout changes (preserve existing)
  useEffect(() => {
    setSlots((prev) => {
      const next: (Video | null)[] = new Array(layoutSize).fill(null);
      prev.slice(0, layoutSize).forEach((v, i) => {
        next[i] = v;
      });
      return next;
    });
    if (selectedSlot !== null && selectedSlot >= layoutSize) {
      setSelectedSlot(null);
    }
  }, [layoutSize]);

  const addCamera = (cam: Video) => {
    setSlots((prev) => {
      const next = [...prev];
      let target = selectedSlot;
      if (target === null) {
        target = prev.findIndex((s) => s === null);
        if (target === -1) target = 0;
      }
      next[target] = cam;
      return next;
    });
    // After placing, advance selection to next empty slot
    setSelectedSlot((prev) => {
      const start = prev !== null ? prev : 0;
      for (let i = start + 1; i < layoutSize; i++) {
        if (slots[i] === null) return i;
      }
      return null;
    });
  };

  const clearAll = () => {
    setSlots(new Array(layoutSize).fill(null));
    setSelectedSlot(null);
  };

  const removeFromSlot = (idx: number) => {
    setSlots((prev) => {
      const next = [...prev];
      next[idx] = null;
      return next;
    });
    if (selectedSlot === idx) setSelectedSlot(null);
  };

  const layout = LAYOUTS.find((l) => l.id === layoutSize)!;
  const filledCount = slots.filter((s) => s !== null).length;

  return (
    <div
      className="h-screen w-screen flex flex-col overflow-hidden"
      style={{
        background: '#0a0a0a',
        color: '#f0f0f0',
        fontFamily: 'Geist, system-ui, sans-serif',
      }}
    >
      <style>{`
        @keyframes recPulse { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }
        .rec-pulse { animation: recPulse 1.6s ease-in-out infinite; }
        .vms-scroll::-webkit-scrollbar { width: 6px; }
        .vms-scroll::-webkit-scrollbar-track { background: #1a1a1a; }
        .vms-scroll::-webkit-scrollbar-thumb { background: #333; border-radius: 3px; }
        .vms-scroll::-webkit-scrollbar-thumb:hover { background: #444; }
      `}</style>

      <TopBar onExitVMS={onExitVMS} />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar onCameraClick={addCamera} query={query} setQuery={setQuery} />

        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Sub-toolbar */}
          <div
            className="h-9 flex items-center justify-between px-3 flex-shrink-0"
            style={{ background: '#151515', borderBottom: '1px solid #2a2a2a' }}
          >
            <div className="flex items-center gap-3">
              <span className="text-[11px] text-zinc-500">
                <span className="font-mono text-zinc-300">{filledCount}</span>
                <span className="text-zinc-600"> / </span>
                <span className="font-mono text-zinc-500">{layoutSize}</span>
                <span className="ml-1.5 text-zinc-600">monitorando</span>
              </span>
              {selectedSlot !== null && (
                <span
                  className="text-[10px] font-mono px-2 py-0.5 rounded"
                  style={{
                    color: SELECT_BORDER,
                    border: `1px solid ${SELECT_BORDER}55`,
                  }}
                >
                  SLOT {selectedSlot + 1} ATIVO
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={clearAll}
                className="text-[10px] font-mono text-zinc-500 hover:text-zinc-200 px-2 h-6 rounded"
                style={{ transition: 'all 150ms' }}
              >
                Limpar
              </button>
              <LayoutSelector value={layoutSize} onChange={setLayoutSize} />
            </div>
          </div>

          {/* Grid */}
          <div
            className="flex-1 p-1 grid gap-1 overflow-hidden"
            style={{
              gridTemplateColumns: `repeat(${layout.cols}, 1fr)`,
              gridTemplateRows: `repeat(${layout.rows}, 1fr)`,
            }}
          >
            {slots.map((slot, i) => (
              <VideoSlot
                key={i}
                index={i}
                video={slot}
                isSelected={selectedSlot === i}
                onSelect={() => setSelectedSlot(i)}
                onRemove={() => removeFromSlot(i)}
              />
            ))}
          </div>

          {/* Bottom status bar */}
          <div
            className="h-6 flex items-center justify-between px-3 flex-shrink-0 text-[10px] font-mono"
            style={{
              background: '#0f0f0f',
              borderTop: '1px solid #2a2a2a',
              color: '#666',
            }}
          >
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: '#4ade80', boxShadow: '0 0 6px #4ade80' }}
                />
                <span className="text-zinc-400">SISTEMA ONLINE</span>
              </span>
              <span>v2.1.4-build.{new Date().getFullYear()}1104</span>
              <span style={{ color: '#00e5ff' }}>VERSÃO DE DEMONSTRAÇÃO</span>
            </div>
            <div className="flex items-center gap-4">
              <span>
                CPU <span className="text-zinc-400">12%</span>
              </span>
              <span>
                NET <span className="text-zinc-400">↓ 24.3 Mbps</span>
              </span>
              <span>
                STORAGE <span className="text-zinc-400">847 TB / 1.2 PB</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
