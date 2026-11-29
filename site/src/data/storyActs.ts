export interface PickupDocItem {
  id: string;
  actLabel: string;
  title: string;
  x: number;
  y: number;
  rotate: number;
  tone: 'mist' | 'mint' | 'butter' | 'lilac';
}

export interface MasonryProjectItem {
  id: string;
  title: string;
  role: string;
  metric?: string;
  image?: string;
  imageAlt?: string;
  badge?: string;
  tone: 'mist' | 'mint' | 'butter' | 'lilac';
  tags: string[];
}

export const storyMeta = {
  title: 'YUBAI. · 七幕滚动叙事框架（Act 00–06）',
  description: '正午午睡 → 13:14 惊醒 → 摔倒捡文件 → 幕 0–6 滚动叙事框架',
  marqueeText: '// 13:14!! // 76 MIN TO 14:30 INTERVIEW // PICK UP ALL FILES TO CONTINUE //',
};

export const openingFallData = {
  shot8: {
    code: 'SHOT 08',
    badge: '2D 漫画 · 摔倒俯角（真转换③）',
    sfx: 'CRASH!!',
    tag: '13:21 · TRIP',
    text: '冲出房门瞬间脚下一绊——四散的履历纸张铺满地面。',
  },
  shot10: {
    code: 'SHOT 10',
    badge: '3D 主体 · 出门',
    sfx: 'SLAM!',
    tag: '13:23 · OUT',
    text: '把最后一份纸塞进帆布包，推门冲进正午阳光里。',
  },
};

export const pickupItems: PickupDocItem[] = [
  { id: 'act-0', actLabel: 'ACT 00', title: '个人定位', x: 22, y: 30, rotate: -7, tone: 'butter' },
  { id: 'act-1', actLabel: 'ACT 01', title: '教育起点', x: 48, y: 24, rotate: 4, tone: 'mist' },
  { id: 'act-2', actLabel: 'ACT 02', title: '技能栈', x: 74, y: 34, rotate: -4, tone: 'mint' },
  { id: 'act-3', actLabel: 'ACT 03', title: '实习撞墙', x: 30, y: 64, rotate: 6, tone: 'lilac' },
  { id: 'act-4', actLabel: 'ACT 04', title: '核心项目', x: 56, y: 58, rotate: -5, tone: 'butter' },
  { id: 'act-5', actLabel: 'ACT 05', title: '校园经历', x: 78, y: 68, rotate: 5, tone: 'mist' },
  { id: 'act-6', actLabel: 'ACT 06', title: '个人自评', x: 44, y: 78, rotate: -2, tone: 'mint' },
];

export const act0Data = {
  id: 'act-0',
  code: 'ACT 00',
  badge: '个人 · 简历封面',
  tag: '13:24 · WHO',
  text: '【待填】一句话自我定位（定调全片文案语气，不简历化）。',
  placeholderNote: '内容槽：姓名 / 一句话自我定位 / 核心方向',
};

export const act1Data = {
  id: 'act-1',
  code: 'ACT 01',
  badge: '教育 · 起点物件',
  tag: '13:26 · ORIGIN',
  text: '【待填】起点不是学校，是第一次接触电脑/代码的瞬间。',
  placeholderNote: '内容槽：第一台电脑 / 第一门课的具体物件',
};

export const act2Data = {
  id: 'act-2',
  code: 'ACT 02',
  badge: '技能 · 光扫物件',
  tag: '13:29 · CRAFT',
  text: '技能不是清单，是手上磨出来的茧——随视线扫过依次点亮。',
  slots: [
    { label: 'Node / TypeScript', status: '已有线索' },
    { label: 'Python / Agent', status: '已有线索' },
    { label: 'Obsidian / Hermes', status: '已有线索' },
    { label: '【待填】其余核心工具栈', status: '待填' },
  ],
};

export const act3Data = {
  id: 'act-3',
  code: 'ACT 03',
  badge: '实习 · 光色首次转冷',
  tag: '13:34 · REALITY',
  text: '【待填】第一次被现实撞。光的色温从正午暖调首次切冷。',
  placeholderNote: '内容槽：整幕零素材（做过什么 / 在哪 / 被什么撞了）',
};

export const act4Projects: MasonryProjectItem[] = [
  {
    id: 'proj-agent-contest',
    title: '校园智能体竞赛（独立扛下主流程）',
    role: '【待填】主创 / 架构',
    metric: '【待填】竞赛名次',
    badge: 'ACT 04 // 颜艺② 组员撂挑子',
    tone: 'butter',
    tags: ['Agent', 'Solo Carry', '【待填】技术栈'],
  },
  {
    id: 'proj-airp-os',
    title: 'AIRP OS',
    role: '【待填】核心开发',
    metric: '【待填】关键指标',
    badge: 'SYSTEM',
    tone: 'mist',
    tags: ['OS / UI', '【待填】模块'],
  },
  {
    id: 'proj-workbuddy',
    title: 'WorkBuddy',
    role: '【待填】产品与前端',
    metric: '【待填】使用反馈',
    badge: 'WORKFLOW',
    tone: 'mint',
    tags: ['Productivity', '【待填】亮点'],
  },
  {
    id: 'proj-web-deck',
    title: '自制网站代替 PPT（当众获赞）',
    role: '设计 & 全栈实现',
    metric: '现场演示',
    badge: 'HIGHLIGHT',
    tone: 'lilac',
    tags: ['Astro', 'GSAP', 'Interactive'],
  },
];

export const act5Data = {
  id: 'act-5',
  code: 'ACT 05',
  badge: '校园经历 · 光转暗',
  tag: '13:45 · PEOPLE',
  text: '【待填】折腾过的社团与活动，最后留下的是人。',
  placeholderNote: '内容槽：改文件 / 组织竞赛 / 追星物料取舍',
};

export const act6Data = {
  id: 'act-6',
  code: 'ACT 06',
  badge: '结尾 · 日光破幕',
  tag: '14:28 · SUNLIGHT',
  text: '走出楼门，下午的太阳白晃晃地砸下来——时间用完了，人赶上了。',
  loopCta: 'The end. Start again.',
};
