// ═══════════════════════════════════════════════════════════
// data.ts — Fonte única de dados, importada pelo Showcase e VMS
// ═══════════════════════════════════════════════════════════

import {
  Eye, AlertTriangle, ShieldCheck, Activity, Radar,
  UserSearch, Target, Thermometer, Cog, Layers
} from 'lucide-react';

// ───── CONFIG ─────
export const BASE_URL = 'https://f005.backblazeb2.com/file/video-demo-analiticos';
export const ACCENT = '#00e5ff';

// Backblaze armazena nomes em forma NFD (Mac) e usa "+" para espaços
export function buildVideoUrl(filename: string): string {
  return `${BASE_URL}/${encodeURIComponent(filename.normalize('NFD')).replace(/%20/g, '+')}`;
}

function parseVideoMeta(filename: string) {
  let name = filename.replace(/\.mp4$/i, '');
  let part = '';
  const partMatch = name.match(/\s*\((\d+)\s+de\s+(\d+)\)\s*$/i);
  if (partMatch) {
    part = `Parte ${partMatch[1]} de ${partMatch[2]}`;
    name = name.replace(partMatch[0], '').trim();
  }
  const segs = name.split(' - ');
  const title = segs[0].trim();
  let subtitle = segs.slice(1).join(' · ').trim();
  if (part) subtitle = subtitle ? `${subtitle} · ${part}` : part;
  return { title, subtitle };
}

// ───── TAXONOMY ─────
export const SECTORS = [
  { id: 'mineracao', label: 'Mineração', short: 'MIN' },
  { id: 'ferroviaria', label: 'Logística Ferroviária', short: 'FER' },
  { id: 'industria', label: 'Indústria & Manufatura', short: 'IND' },
  { id: 'energia', label: 'Energia & Infraestrutura', short: 'ENE' },
  { id: 'seguranca', label: 'Segurança & Frota', short: 'SEG' },
  { id: 'agro', label: 'Agronegócio', short: 'AGR' },
  { id: 'plataforma', label: 'Plataforma', short: 'SIS' },
];

export const TYPES: Record<string, { label: string; icon: any }> = {
  inspecao: { label: 'Inspeção', icon: Eye },
  anomalia: { label: 'Anomalia / Falha', icon: AlertTriangle },
  conformidade: { label: 'Conformidade', icon: ShieldCheck },
  comportamento: { label: 'Comportamento', icon: Activity },
  invasao: { label: 'Detecção de Intrusão', icon: Radar },
  reconhecimento: { label: 'Reconhecimento', icon: UserSearch },
  medicao: { label: 'Medição', icon: Target },
  mapa: { label: 'Mapa de Calor', icon: Thermometer },
  sistema: { label: 'Sistema / Plataforma', icon: Cog },
};

export const TYPE_COLORS: Record<string, string> = {
  inspecao: '#00e5ff',
  anomalia: '#f43f5e',
  conformidade: '#4ade80',
  comportamento: '#ff9d4d',
  invasao: '#ff4d6d',
  reconhecimento: '#a78bfa',
  medicao: '#fbbf24',
  mapa: '#fb923c',
  sistema: '#94a3b8',
};

// ───── TYPES ─────
export type Video = {
  id: string;
  file: string;
  sector: string;
  type: string;
  title: string;
  subtitle: string;
  featured?: boolean;
};

// ───── CATALOG ─────
const RAW_VIDEOS = [
  { file: 'Análise de Materiais em Separação.mp4', sector: 'industria', type: 'medicao' },
  { file: 'Análise de Rugosidade e Falha em Soldas (1 de 2).mp4', sector: 'industria', type: 'inspecao' },
  { file: 'Análise de Rugosidade e Falha em Soldas (2 de 2).mp4', sector: 'industria', type: 'inspecao' },
  { file: 'Barragens - Detecção de Movimentações Irregulares (1 de 3).mp4', sector: 'mineracao', type: 'invasao', featured: true },
  { file: 'Barragens - Detecção de Movimentações Irregulares (2 de 3).mp4', sector: 'mineracao', type: 'invasao' },
  { file: 'Barragens - Detecção de Movimentações Irregulares (3 de 3).mp4', sector: 'mineracao', type: 'invasao' },
  { file: 'Conformidade no Uso de EPIs (1 de 3).mp4', sector: 'seguranca', type: 'conformidade' },
  { file: 'Conformidade no Uso de EPIs (2 de 3).mp4', sector: 'seguranca', type: 'conformidade' },
  { file: 'Conformidade no Uso de EPIs (3 de 3).mp4', sector: 'seguranca', type: 'conformidade' },
  { file: 'Controle de Acesso - Reconhecimento Facial e Placas (1 de 3).mp4', sector: 'seguranca', type: 'reconhecimento' },
  { file: 'Controle de Acesso - Reconhecimento Facial e Placas (2 de 3).mp4', sector: 'seguranca', type: 'reconhecimento' },
  { file: 'Controle de Acesso - Reconhecimento Facial e Placas (3 de 3).mp4', sector: 'seguranca', type: 'reconhecimento' },
  { file: 'Controle de Produção - Fluxo de Material.mp4', sector: 'industria', type: 'medicao' },
  { file: 'Detecção de Portas Abertas em Áreas Críticas.mp4', sector: 'seguranca', type: 'invasao' },
  { file: 'Detecção de Animais na Pista.mp4', sector: 'seguranca', type: 'invasao' },
  { file: 'Detecção de Arma de Fogo - Fuzil.mp4', sector: 'seguranca', type: 'invasao' },
  { file: 'Detecção de Armas e Rosto Encoberto (1 de 3).mp4', sector: 'seguranca', type: 'invasao', featured: true },
  { file: 'Detecção de Armas e Rosto Encoberto (2 de 3).mp4', sector: 'seguranca', type: 'invasao' },
  { file: 'Detecção de Armas e Rosto Encoberto (3 de 3).mp4', sector: 'seguranca', type: 'invasao' },
  { file: 'Detecção de Biorredutor BioA - Simulação.mp4', sector: 'industria', type: 'anomalia' },
  { file: 'Detecção de Carga ou Vazio em Caminhão.mp4', sector: 'mineracao', type: 'medicao' },
  { file: 'Detecção de Conformidade de Trilhos (1 de 2).mp4', sector: 'ferroviaria', type: 'inspecao' },
  { file: 'Detecção de Conformidade de Trilhos (2 de 2).mp4', sector: 'ferroviaria', type: 'inspecao' },
  { file: 'Detecção de Contaminantes (1 de 3).mp4', sector: 'industria', type: 'anomalia' },
  { file: 'Detecção de Contaminantes (2 de 3).mp4', sector: 'industria', type: 'anomalia' },
  { file: 'Detecção de Contaminantes (3 de 3).mp4', sector: 'industria', type: 'anomalia' },
  { file: 'Detecção de Corrosão Offshore.mp4', sector: 'energia', type: 'anomalia' },
  { file: 'Detecção de Desalinhamento de Correia (1 de 3).mp4', sector: 'mineracao', type: 'anomalia' },
  { file: 'Detecção de Desalinhamento de Correia (2 de 3).mp4', sector: 'mineracao', type: 'anomalia' },
  { file: 'Detecção de Desalinhamento de Correia (3 de 3).mp4', sector: 'mineracao', type: 'anomalia' },
  { file: 'Detecção de EPIs e Pessoas.mp4', sector: 'seguranca', type: 'conformidade' },
  { file: 'Detecção de Empilhadeiras e Pessoas (1 de 2).mp4', sector: 'industria', type: 'invasao' },
  { file: 'Detecção de Empilhadeiras e Pessoas (2 de 2).mp4', sector: 'industria', type: 'invasao' },
  { file: 'Detecção de Entupimento de Silos e Inconformidades (1 de 4).mp4', sector: 'industria', type: 'anomalia' },
  { file: 'Detecção de Entupimento de Silos e Inconformidades (2 de 4).mp4', sector: 'industria', type: 'anomalia' },
  { file: 'Detecção de Entupimento de Silos e Inconformidades (3 de 4).mp4', sector: 'industria', type: 'anomalia' },
  { file: 'Detecção de Entupimento de Silos e Inconformidades (4 de 4).mp4', sector: 'industria', type: 'anomalia' },
  { file: 'Detecção de Extrator Metálico Cheio.mp4', sector: 'industria', type: 'anomalia' },
  { file: 'Detecção de Fogo e Fumaça em Área Ampla.mp4', sector: 'seguranca', type: 'invasao', featured: true },
  { file: 'Detecção de Matacão - S11D BM11 (1 de 2).mp4', sector: 'mineracao', type: 'anomalia', featured: true },
  { file: 'Detecção de Matacão - S11D BM11 (2 de 2).mp4', sector: 'mineracao', type: 'anomalia' },
  { file: 'Detecção de Matacão - Tempo Real (1 de 2).mp4', sector: 'mineracao', type: 'anomalia' },
  { file: 'Detecção de Matacão - Tempo Real (2 de 2).mp4', sector: 'mineracao', type: 'anomalia' },
  { file: 'Detecção de Perda de Dentes da Escavadeira (1 de 4).mp4', sector: 'mineracao', type: 'anomalia' },
  { file: 'Detecção de Perda de Dentes da Escavadeira (2 de 4).mp4', sector: 'mineracao', type: 'anomalia' },
  { file: 'Detecção de Perda de Dentes da Escavadeira (3 de 4).mp4', sector: 'mineracao', type: 'anomalia' },
  { file: 'Detecção de Perda de Dentes da Escavadeira (4 de 4).mp4', sector: 'mineracao', type: 'anomalia' },
  { file: 'Detecção de Pessoas - Intrusão Área Externa Ampla (1 de 2).mp4', sector: 'seguranca', type: 'invasao' },
  { file: 'Detecção de Pessoas - Intrusão Área Externa Ampla (2 de 2).mp4', sector: 'seguranca', type: 'invasao' },
  { file: 'Detecção de Pessoas - Subestação Intrusão.mp4', sector: 'energia', type: 'invasao', featured: true },
  { file: 'Detecção de Pessoas - Área Externa Intrusão.mp4', sector: 'seguranca', type: 'invasao' },
  { file: 'Detecção de Pessoas na Pista - Condução Perigosa.mp4', sector: 'seguranca', type: 'comportamento' },
  { file: 'Detecção de Pragas e Insetos.mp4', sector: 'agro', type: 'anomalia' },
  { file: 'Detecção de Rasgos Falhas e Bolhas.mp4', sector: 'industria', type: 'anomalia' },
  { file: 'Detecção de Uso de Celular em Locais Proibidos.mp4', sector: 'seguranca', type: 'comportamento' },
  { file: 'Detecção e Leitura de Placas de Veículos (1 de 2).mp4', sector: 'seguranca', type: 'reconhecimento' },
  { file: 'Detecção e Leitura de Placas de Veículos (2 de 2).mp4', sector: 'seguranca', type: 'reconhecimento' },
  { file: 'Detecção em Movimento - Zona de Risco de Colisão.mp4', sector: 'industria', type: 'invasao' },
  { file: 'Drone - Análise de Pilhas de Minério.mp4', sector: 'mineracao', type: 'medicao' },
  { file: 'Drone - Inspeção de Torres de Transmissão.mp4', sector: 'energia', type: 'inspecao' },
  { file: 'Drone com Câmera Térmica - Detecção de Falhas (1 de 4).mp4', sector: 'energia', type: 'anomalia', featured: true },
  { file: 'Drone com Câmera Térmica - Detecção de Falhas (2 de 4).mp4', sector: 'energia', type: 'anomalia' },
  { file: 'Drone com Câmera Térmica - Detecção de Falhas (3 de 4).mp4', sector: 'energia', type: 'anomalia' },
  { file: 'Drone com Câmera Térmica - Detecção de Falhas (4 de 4).mp4', sector: 'energia', type: 'anomalia' },
  { file: 'Engate de Panela - Içamento Seguro (1 de 4).mp4', sector: 'industria', type: 'conformidade' },
  { file: 'Engate de Panela - Içamento Seguro (2 de 4).mp4', sector: 'industria', type: 'conformidade' },
  { file: 'Engate de Panela - Içamento Seguro (3 de 4).mp4', sector: 'industria', type: 'conformidade' },
  { file: 'Engate de Panela - Içamento Seguro (4 de 4).mp4', sector: 'industria', type: 'conformidade' },
  { file: 'Engate de Panela - Içamento Seguro 2 (1 de 2).mp4', sector: 'industria', type: 'conformidade' },
  { file: 'Engate de Panela - Içamento Seguro 2 (2 de 2).mp4', sector: 'industria', type: 'conformidade' },
  { file: 'Face Recognition - Liveness e Reconhecimento Facial.mp4', sector: 'seguranca', type: 'reconhecimento' },
  { file: 'Gestão Automática de Obras - CPFL.mp4', sector: 'energia', type: 'sistema' },
  { file: 'Indústria Automotiva - Análise de Conformidade (1 de 2).mp4', sector: 'industria', type: 'conformidade', featured: true },
  { file: 'Indústria Automotiva - Análise de Conformidade (2 de 2).mp4', sector: 'industria', type: 'conformidade' },
  { file: 'Inspeção de Comportamento ao Volante (1 de 3).mp4', sector: 'seguranca', type: 'comportamento' },
  { file: 'Inspeção de Comportamento ao Volante (2 de 3).mp4', sector: 'seguranca', type: 'comportamento' },
  { file: 'Inspeção de Comportamento ao Volante (3 de 3).mp4', sector: 'seguranca', type: 'comportamento' },
  { file: 'Inspeção de Parafusos e Trincas - Britador Primário (1 de 3).mp4', sector: 'mineracao', type: 'inspecao' },
  { file: 'Inspeção de Parafusos e Trincas - Britador Primário (2 de 3).mp4', sector: 'mineracao', type: 'inspecao' },
  { file: 'Inspeção de Parafusos e Trincas - Britador Primário (3 de 3).mp4', sector: 'mineracao', type: 'inspecao' },
  { file: 'Inspeção de Vagões - Conformidade DDVs e Molas (1 de 4).mp4', sector: 'ferroviaria', type: 'inspecao' },
  { file: 'Inspeção de Vagões - Conformidade DDVs e Molas (2 de 4).mp4', sector: 'ferroviaria', type: 'inspecao' },
  { file: 'Inspeção de Vagões - Conformidade DDVs e Molas (3 de 4).mp4', sector: 'ferroviaria', type: 'inspecao' },
  { file: 'Inspeção de Vagões - Conformidade DDVs e Molas (4 de 4).mp4', sector: 'ferroviaria', type: 'inspecao' },
  { file: 'Inspeção de Vagões WIVA e Cargas IAV.mp4', sector: 'ferroviaria', type: 'inspecao', featured: true },
  { file: 'Interface Personalizada para Inspeção.mp4', sector: 'plataforma', type: 'sistema' },
  { file: 'Invasão de Áreas - Alertas em Tempo Real (1 de 2).mp4', sector: 'seguranca', type: 'invasao' },
  { file: 'Invasão de Áreas - Alertas em Tempo Real (2 de 2).mp4', sector: 'seguranca', type: 'invasao' },
  { file: 'Layout do Sistema.mp4', sector: 'plataforma', type: 'sistema' },
  { file: 'Lidar - Inspeção de Vagões.mp4', sector: 'ferroviaria', type: 'inspecao' },
  { file: 'Mapa de Calor - Análise por Área.mp4', sector: 'mineracao', type: 'mapa', featured: true },
  { file: 'Mapa de Calor.mp4', sector: 'seguranca', type: 'mapa' },
  { file: 'Medição Online de Espessura das Correias.mp4', sector: 'mineracao', type: 'medicao' },
  { file: 'Medição de Placas em Britador de Mandíbula com Lidar.mp4', sector: 'mineracao', type: 'medicao' },
  { file: 'Objetos Retirados - Ruptura de Produtos (1 de 2).mp4', sector: 'industria', type: 'anomalia' },
  { file: 'Objetos Retirados - Ruptura de Produtos (2 de 2).mp4', sector: 'industria', type: 'anomalia' },
  { file: 'Pessoa em Área de Risco - Alerta em Tempo Real.mp4', sector: 'seguranca', type: 'invasao' },
  { file: 'Pessoas Rondando - Loitering.mp4', sector: 'seguranca', type: 'comportamento' },
  { file: 'Processo Industrial - Detecção de Minério na Borda.mp4', sector: 'mineracao', type: 'anomalia' },
  { file: 'Processo Industrial - Distância de Minério na Borda.mp4', sector: 'mineracao', type: 'medicao' },
  { file: 'Projeto IAV Vale - Inspeção de Cargas.mp4', sector: 'ferroviaria', type: 'inspecao' },
  { file: 'Reconhecimento de Pessoas - Blocklist.mp4', sector: 'seguranca', type: 'reconhecimento' },
  { file: 'Segurança - Detecção de Pessoas em Locais Críticos (1 de 3).mp4', sector: 'seguranca', type: 'invasao' },
  { file: 'Segurança - Detecção de Pessoas em Locais Críticos (2 de 3).mp4', sector: 'seguranca', type: 'invasao' },
  { file: 'Segurança - Detecção de Pessoas em Locais Críticos (3 de 3).mp4', sector: 'seguranca', type: 'invasao' },
  { file: 'Segurança - Detecção de Pessoas em Locais Críticos 2.mp4', sector: 'seguranca', type: 'invasao' },
  { file: 'Segurança de Içamento em Ponte Rolante.mp4', sector: 'industria', type: 'conformidade' },
  { file: 'Software de Gestão de Voos - Rota Pré-Programada.mp4', sector: 'plataforma', type: 'sistema' },
  { file: 'Software de Monitoramento - Exemplo.mp4', sector: 'plataforma', type: 'sistema' },
];

export const VIDEOS: Video[] = RAW_VIDEOS.map((v, i) => ({
  ...v,
  id: `v${String(i + 1).padStart(3, '0')}`,
  ...parseVideoMeta(v.file),
}));

// Status determinístico de "online/offline" — pseudo-aleatório baseado no índice.
// Produz ~30% offline, mas estável entre renders.
export function isCameraOffline(idx: number): boolean {
  return idx % 4 === 1 || idx % 7 === 3;
}
