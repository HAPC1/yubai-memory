/**
 * 故事页 23 张 v2 分镜图的双层视差 + 破框弹出 + 微呼吸配置表
 * 资源由本地 rembg (isnet-general-use) + OpenCV 多尺度 Telea 补全生成，
 * 100% 保留原图像素与画风，单文件均控制在 500 KB 预算内。
 */
export type BreathMode = 'breathe' | 'float' | 'none';

export interface EntryVector {
  x?: number;
  y?: number;
  scale?: number;
  rotate?: number;
}

export interface StoryLayerPair {
  bg: string;
  fg: string;
  /** 视差强度系数（默认 1.0） */
  strength?: number;
  /** 前景持续微动模式：breathe（人物呼吸）/ float（物件微浮）/ none */
  breath?: BreathMode;
  /** 滚入瞬间的前景切入位移（px / scale / deg） */
  entry?: EntryVector;
  /** 是否为强动势破框弹出镜头（桌面端前景渲染至边框之上） */
  popout?: boolean;
}

export const STORY_LAYER_MAP: Record<string, StoryLayerPair> = {
  '/assets/v2/13D.webp': {
    bg: '/assets/v2/layers/13D-bg.webp',
    fg: '/assets/v2/layers/13D-fg.webp',
    strength: 0.78,
    breath: 'float',
  },
  '/assets/v2/14A.webp': {
    bg: '/assets/v2/layers/14A-bg.webp',
    fg: '/assets/v2/layers/14A-fg.webp',
    strength: 1.0,
    breath: 'breathe',
    entry: { y: 18, scale: 0.97 },
  },
  '/assets/v2/14D.webp': {
    bg: '/assets/v2/layers/14D-bg.webp',
    fg: '/assets/v2/layers/14D-fg.webp',
    strength: 0.78,
    breath: 'float',
  },
  '/assets/v2/15A.webp': {
    bg: '/assets/v2/layers/15A-bg.webp',
    fg: '/assets/v2/layers/15A-fg.webp',
    strength: 1.05,
    breath: 'float',
    entry: { y: 22, scale: 0.96, rotate: -1.2 },
  },
  '/assets/v2/15B.webp': {
    bg: '/assets/v2/layers/15B-bg.webp',
    fg: '/assets/v2/layers/15B-fg.webp',
    strength: 1.12,
    breath: 'float',
    popout: true,
    entry: { x: 34, y: -22, scale: 0.92, rotate: 2.2 },
  },
  '/assets/v2/15C.webp': {
    bg: '/assets/v2/layers/15C-bg.webp',
    fg: '/assets/v2/layers/15C-fg.webp',
    strength: 0.78,
    breath: 'float',
  },
  '/assets/v2/BEAT01.webp': {
    bg: '/assets/v2/layers/BEAT01-bg.webp',
    fg: '/assets/v2/layers/BEAT01-fg.webp',
    strength: 0.95,
    breath: 'breathe',
    entry: { y: 20, scale: 0.96 },
  },
  '/assets/v2/BEAT02.webp': {
    bg: '/assets/v2/layers/BEAT02-bg.webp',
    fg: '/assets/v2/layers/BEAT02-fg.webp',
    strength: 0.95,
    breath: 'breathe',
    entry: { x: -18, y: 14, scale: 0.96 },
  },
  '/assets/v2/BEAT03.webp': {
    bg: '/assets/v2/layers/BEAT03-bg.webp',
    fg: '/assets/v2/layers/BEAT03-fg.webp',
    strength: 0.95,
    breath: 'breathe',
    entry: { x: 18, y: 14, scale: 0.96 },
  },
  '/assets/v2/BEAT04.webp': {
    bg: '/assets/v2/layers/BEAT04-bg.webp',
    fg: '/assets/v2/layers/BEAT04-fg.webp',
    strength: 0.78,
    breath: 'float',
  },
  '/assets/v2/DESK.webp': {
    bg: '/assets/v2/layers/DESK-bg.webp',
    fg: '/assets/v2/layers/DESK-fg.webp',
    strength: 1.15,
    breath: 'float',
    entry: { y: 20, scale: 0.97 },
  },
  '/assets/v2/ENDA.webp': {
    bg: '/assets/v2/layers/ENDA-bg.webp',
    fg: '/assets/v2/layers/ENDA-fg.webp',
    strength: 0.75,
    breath: 'breathe',
  },
  '/assets/v2/ENDB.webp': {
    bg: '/assets/v2/layers/ENDB-bg.webp',
    fg: '/assets/v2/layers/ENDB-fg.webp',
    strength: 0.75,
    breath: 'breathe',
  },
  '/assets/v2/FINAL01.webp': {
    bg: '/assets/v2/layers/FINAL01-bg.webp',
    fg: '/assets/v2/layers/FINAL01-fg.webp',
    strength: 1.0,
    breath: 'breathe',
    entry: { y: 24, scale: 0.96 },
  },
  '/assets/v2/FINAL02.webp': {
    bg: '/assets/v2/layers/FINAL02-bg.webp',
    fg: '/assets/v2/layers/FINAL02-fg.webp',
    strength: 1.0,
    breath: 'breathe',
    entry: { x: 20, y: 12, scale: 0.97 },
  },
  '/assets/v2/MINDSCAPE.webp': {
    bg: '/assets/v2/layers/MINDSCAPE-bg.webp',
    fg: '/assets/v2/layers/MINDSCAPE-fg.webp',
    strength: 1.25,
    breath: 'breathe',
    entry: { y: 26, scale: 0.95 },
  },
  '/assets/v2/PICKUP.webp': {
    bg: '/assets/v2/layers/PICKUP-bg.webp',
    fg: '/assets/v2/layers/PICKUP-fg.webp',
    strength: 1.15,
    breath: 'float',
    popout: true,
    entry: { x: 26, y: 28, scale: 0.93, rotate: -1.5 },
  },
  '/assets/v2/PRE01.webp': {
    bg: '/assets/v2/layers/PRE01-bg.webp',
    fg: '/assets/v2/layers/PRE01-fg.webp',
    strength: 0.92,
    breath: 'breathe',
    entry: { x: -16, y: 16, scale: 0.96 },
  },
  '/assets/v2/PRE02.webp': {
    bg: '/assets/v2/layers/PRE02-bg.webp',
    fg: '/assets/v2/layers/PRE02-fg.webp',
    strength: 0.92,
    breath: 'float',
    entry: { x: 16, y: -14, scale: 0.96 },
  },
  '/assets/v2/PRE03.webp': {
    bg: '/assets/v2/layers/PRE03-bg.webp',
    fg: '/assets/v2/layers/PRE03-fg.webp',
    strength: 1.12,
    breath: 'breathe',
    popout: true,
    entry: { x: -20, y: 38, scale: 0.93, rotate: -1.4 },
  },
  '/assets/v2/RUSH01.webp': {
    bg: '/assets/v2/layers/RUSH01-bg.webp',
    fg: '/assets/v2/layers/RUSH01-fg.webp',
    strength: 0.98,
    breath: 'breathe',
    entry: { x: -22, y: 14, scale: 0.96 },
  },
  '/assets/v2/RUSH02.webp': {
    bg: '/assets/v2/layers/RUSH02-bg.webp',
    fg: '/assets/v2/layers/RUSH02-fg.webp',
    strength: 0.98,
    breath: 'breathe',
    entry: { x: 22, y: 14, scale: 0.96 },
  },
  '/assets/v2/RUSH04.webp': {
    bg: '/assets/v2/layers/RUSH04-bg.webp',
    fg: '/assets/v2/layers/RUSH04-fg.webp',
    strength: 0.78,
    breath: 'float',
  },
};

export function getStoryLayerPair(src?: string): StoryLayerPair | null {
  if (!src) return null;
  return STORY_LAYER_MAP[src] ?? null;
}
