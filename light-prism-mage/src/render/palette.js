// GDD 7.2 调色板(严格使用)
export const PAL = {
  bgTop: '#0f172a',
  bgBottom: '#1e1b4b',
  cell: '#1e293b',
  gridLine: 'rgba(51,65,85,0.4)',
  mirrorA: '#dbeafe',
  mirrorB: '#93c5fd',
  mirrorEdge: '#64748b',
  prism: '#cffafe',
  prismDiag: '#67e8f9',
  prismEdge: '#22d3ee',
  wall: '#475569',
  wallDark: '#334155',
  moss: 'rgba(74,222,128,0.6)',
  wood: '#8b5e3c',
  woodHi: '#c69c6d',
  woodDark: '#5c3d26',
  text: '#e2e8f0',
  textDim: 'rgba(226,232,240,0.6)',
  accent: '#fbbf24',
  accentDark: '#b45309',
  stem: '#4ade80',
  side: 'rgba(2,6,23,0.7)',
  invalid: '#ff3366',
  valid: 'rgba(74,222,128,0.6)',
};

export const FONT_STACK = 'ui-rounded, "Nunito", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
export function font(size, weight = 600) {
  return `${weight} ${size}px ${FONT_STACK}`;
}
