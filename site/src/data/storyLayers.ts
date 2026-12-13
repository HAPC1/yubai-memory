/**
 * 故事页 23 张 v2 分镜图的双层视差映射表（背景补全层 + 透明前景层）
 * 由本地 rembg (isnet-general-use) + OpenCV 多尺度 Telea 补全生成，
 * 100% 保留原图像素与画风，单文件均控制在 500 KB 预算内。
 */
export interface StoryLayerPair {
  bg: string;
  fg: string;
  /** 视差强度系数（默认 1.0；大图/焦点图略强，画中画小卡片略克制） */
  strength?: number;
}

export const STORY_LAYER_MAP: Record<string, StoryLayerPair> = {
  '/assets/v2/13D.webp': {
    bg: '/assets/v2/layers/13D-bg.webp',
    fg: '/assets/v2/layers/13D-fg.webp',
    strength: 0.78,
  },
  '/assets/v2/14A.webp': {
    bg: '/assets/v2/layers/14A-bg.webp',
    fg: '/assets/v2/layers/14A-fg.webp',
    strength: 1.0,
  },
  '/assets/v2/14D.webp': {
    bg: '/assets/v2/layers/14D-bg.webp',
    fg: '/assets/v2/layers/14D-fg.webp',
    strength: 0.78,
  },
  '/assets/v2/15A.webp': {
    bg: '/assets/v2/layers/15A-bg.webp',
    fg: '/assets/v2/layers/15A-fg.webp',
    strength: 1.05,
  },
  '/assets/v2/15B.webp': {
    bg: '/assets/v2/layers/15B-bg.webp',
    fg: '/assets/v2/layers/15B-fg.webp',
    strength: 1.0,
  },
  '/assets/v2/15C.webp': {
    bg: '/assets/v2/layers/15C-bg.webp',
    fg: '/assets/v2/layers/15C-fg.webp',
    strength: 0.78,
  },
  '/assets/v2/BEAT01.webp': {
    bg: '/assets/v2/layers/BEAT01-bg.webp',
    fg: '/assets/v2/layers/BEAT01-fg.webp',
    strength: 0.95,
  },
  '/assets/v2/BEAT02.webp': {
    bg: '/assets/v2/layers/BEAT02-bg.webp',
    fg: '/assets/v2/layers/BEAT02-fg.webp',
    strength: 0.95,
  },
  '/assets/v2/BEAT03.webp': {
    bg: '/assets/v2/layers/BEAT03-bg.webp',
    fg: '/assets/v2/layers/BEAT03-fg.webp',
    strength: 0.95,
  },
  '/assets/v2/BEAT04.webp': {
    bg: '/assets/v2/layers/BEAT04-bg.webp',
    fg: '/assets/v2/layers/BEAT04-fg.webp',
    strength: 0.78,
  },
  '/assets/v2/DESK.webp': {
    bg: '/assets/v2/layers/DESK-bg.webp',
    fg: '/assets/v2/layers/DESK-fg.webp',
    strength: 1.15,
  },
  '/assets/v2/ENDA.webp': {
    bg: '/assets/v2/layers/ENDA-bg.webp',
    fg: '/assets/v2/layers/ENDA-fg.webp',
    strength: 0.75,
  },
  '/assets/v2/ENDB.webp': {
    bg: '/assets/v2/layers/ENDB-bg.webp',
    fg: '/assets/v2/layers/ENDB-fg.webp',
    strength: 0.75,
  },
  '/assets/v2/FINAL01.webp': {
    bg: '/assets/v2/layers/FINAL01-bg.webp',
    fg: '/assets/v2/layers/FINAL01-fg.webp',
    strength: 1.0,
  },
  '/assets/v2/FINAL02.webp': {
    bg: '/assets/v2/layers/FINAL02-bg.webp',
    fg: '/assets/v2/layers/FINAL02-fg.webp',
    strength: 1.0,
  },
  '/assets/v2/MINDSCAPE.webp': {
    bg: '/assets/v2/layers/MINDSCAPE-bg.webp',
    fg: '/assets/v2/layers/MINDSCAPE-fg.webp',
    strength: 1.25,
  },
  '/assets/v2/PICKUP.webp': {
    bg: '/assets/v2/layers/PICKUP-bg.webp',
    fg: '/assets/v2/layers/PICKUP-fg.webp',
    strength: 1.1,
  },
  '/assets/v2/PRE01.webp': {
    bg: '/assets/v2/layers/PRE01-bg.webp',
    fg: '/assets/v2/layers/PRE01-fg.webp',
    strength: 0.92,
  },
  '/assets/v2/PRE02.webp': {
    bg: '/assets/v2/layers/PRE02-bg.webp',
    fg: '/assets/v2/layers/PRE02-fg.webp',
    strength: 0.92,
  },
  '/assets/v2/PRE03.webp': {
    bg: '/assets/v2/layers/PRE03-bg.webp',
    fg: '/assets/v2/layers/PRE03-fg.webp',
    strength: 1.0,
  },
  '/assets/v2/RUSH01.webp': {
    bg: '/assets/v2/layers/RUSH01-bg.webp',
    fg: '/assets/v2/layers/RUSH01-fg.webp',
    strength: 0.95,
  },
  '/assets/v2/RUSH02.webp': {
    bg: '/assets/v2/layers/RUSH02-bg.webp',
    fg: '/assets/v2/layers/RUSH02-fg.webp',
    strength: 0.95,
  },
  '/assets/v2/RUSH04.webp': {
    bg: '/assets/v2/layers/RUSH04-bg.webp',
    fg: '/assets/v2/layers/RUSH04-fg.webp',
    strength: 0.78,
  },
};

export function getStoryLayerPair(src?: string): StoryLayerPair | null {
  if (!src) return null;
  return STORY_LAYER_MAP[src] ?? null;
}
