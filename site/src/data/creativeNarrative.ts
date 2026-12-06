// 横向滚动叙事中间页（创意魔方 → 数据魔方）占位文案与图片槽位配置
// 后续替换真实作品图时，直接在对应图片对象添加 src: '/assets/xxx.jpg' 即可自动接入黑白→液态彩色动效

export interface PlaceholderImageSpec {
  id: string;
  fig: string;
  label: string;
  ratio: string;
  caption: string;
  /** 填入真实图片路径后自动替换抽象色块占位 */
  src?: string;
  /** 占位视觉的彩色方案（默认呈黑白，Hover 时以液态按钮波浪恢复色彩） */
  artBg: string;
  artAccent: string;
  artAccent2: string;
}

export interface HeroOverlayCard {
  id: string;
  index: string;
  title: string;
  metric: string;
  detail: string;
}

export const creativeBridgeMeta = {
  kicker: '01.5 · HORIZONTAL NARRATIVE / CREATIVE → DATA',
  chapters: [
    { id: 'spread-1', num: '01', label: '序章 · 视觉切片', ratio: 0 },
    { id: 'spread-2', num: '02', label: '矩阵 · 灵感拼图', ratio: 0.28 },
    { id: 'spread-3', num: '03', label: '焦点 · 核心拆解', ratio: 0.59 },
    { id: 'spread-4', num: '04', label: '长廊 · 秩序过渡', ratio: 0.94 },
  ],
};

// Spread 01（对应参考图第 6 页：左蓝魔方 + 右上黑图 + 右下裸排文字）
export const spread01 = {
  cubeTag: 'FACE 02 · VIS → STORY',
  cubeTitle: '创意魔方展开',
  cubeHint: '继续向下滚动 · 横向展开视觉叙事 →',
  featureImage: {
    id: 'img-01',
    fig: 'FIG. 01',
    label: 'KEY VISUAL · 主视觉占位',
    ratio: '16 : 10',
    caption: '品牌主视觉与情绪板定调',
    artBg: 'linear-gradient(135deg, #1b365d 0%, #3b6ee8 52%, #dfc052 100%)',
    artAccent: '#dfc052',
    artAccent2: '#5b88c2',
  } satisfies PlaceholderImageSpec,
  leadText: {
    tag: 'PROLOGUE / 01',
    title: '先让画面成立，再让逻辑闭环。',
    body: '从零散的草图、配色实验与排版节拍出发，我习惯把抽象需求先翻译成可感知的视觉切片——每一帧构图都在为后续的信息层级与数据叙事铺路。',
  },
};

// Spread 02（对应参考图第 7 页：3 列错落黑白图与裸排文字）
export const spread02 = {
  col1: {
    topImg: {
      id: 'img-02',
      fig: 'FIG. 02',
      label: 'GRID · 视觉占位',
      ratio: '1 : 1',
      caption: '高对比版式草稿',
      artBg: 'linear-gradient(140deg, #1f2937 0%, #5b88c2 55%, #93c5fd 100%)',
      artAccent: '#93c5fd',
      artAccent2: '#dfc052',
    } satisfies PlaceholderImageSpec,
    midText: {
      tag: 'NOTE 01',
      text: '网格不是束缚，而是让信息在 0.8 秒内被准确扫读的隐形骨架。',
    },
    botImg: {
      id: 'img-03',
      fig: 'FIG. 03',
      label: 'TYPE · 视觉占位',
      ratio: '1 : 1',
      caption: '字阶与留白实验',
      artBg: 'linear-gradient(135deg, #3b1d2e 0%, #c84b31 54%, #f4a261 100%)',
      artAccent: '#f4a261',
      artAccent2: '#e76f51',
    } satisfies PlaceholderImageSpec,
  },
  col2: {
    topText: {
      tag: 'NOTE 02',
      text: '克制的黑白基底，把注意力留给真正需要发光的焦点画面。',
    },
    midImg: {
      id: 'img-04',
      fig: 'FIG. 04',
      label: 'MOTION · 视觉占位',
      ratio: '1 : 1',
      caption: '微交互与节奏定帧',
      artBg: 'linear-gradient(145deg, #14332b 0%, #24c49a 56%, #d2f400 100%)',
      artAccent: '#d2f400',
      artAccent2: '#24c49a',
    } satisfies PlaceholderImageSpec,
    botText: {
      tag: 'NOTE 03',
      text: '用分镜思维拆解页面，让每一次滚动都像翻开下一页画册。',
    },
  },
  col3: {
    topImg: {
      id: 'img-05',
      fig: 'FIG. 05',
      label: 'SYSTEM · 视觉占位',
      ratio: '1 : 1',
      caption: '组件规范与模切贴纸',
      artBg: 'linear-gradient(135deg, #2b2142 0%, #7c5cff 55%, #f472b6 100%)',
      artAccent: '#f472b6',
      artAccent2: '#a78bfa',
    } satisfies PlaceholderImageSpec,
    midText: {
      tag: 'NOTE 04',
      text: '把一次性灵感沉淀为可复用的设计 Token 与图形组件库。',
    },
    botImg: {
      id: 'img-06',
      fig: 'FIG. 06',
      label: 'CRAFT · 视觉占位',
      ratio: '1 : 1',
      caption: '多端响应式适配测试',
      artBg: 'linear-gradient(135deg, #1e3a5f 0%, #0ea5e9 55%, #38bdf8 100%)',
      artAccent: '#dfc052',
      artAccent2: '#38bdf8',
    } satisfies PlaceholderImageSpec,
  },
};

// Spread 03（对应参考图第 8 页：左侧巨幅黑图 + 底部 3 个虚线框 + 右侧裸排专栏与双图）
export const spread03 = {
  heroImage: {
    id: 'img-07',
    fig: 'FIG. 07 · HERO',
    label: 'FULL-BLEED SHOWCASE · 核心展板占位',
    ratio: '3 : 4',
    caption: '跨屏沉浸式视觉叙事主展板',
    artBg: 'linear-gradient(155deg, #121b2e 0%, #2b59a6 42%, #c98f2e 82%, #e85d3d 100%)',
    artAccent: '#dfc052',
    artAccent2: '#5b88c2',
  } satisfies PlaceholderImageSpec,
  dashedCards: [
    {
      id: 'pillar-1',
      index: '01',
      title: '视觉锚点',
      metric: '3 SEC',
      detail: '首屏即建立清晰识别记忆，用强烈黑白反差锁住视线重心。',
    },
    {
      id: 'pillar-2',
      index: '02',
      title: '叙事节奏',
      metric: '4 ACTS',
      detail: '横向流动打破常规简历疲态，按起承转合控制信息密度。',
    },
    {
      id: 'pillar-3',
      index: '03',
      title: '落地精度',
      metric: '1 : 1',
      detail: '从 Figma 设计稿到前端动效像素级还原，兼顾性能与手感。',
    },
  ] satisfies HeroOverlayCard[],
  collageText: {
    tag: 'METHODOLOGY / 03',
    title: '当审美直觉遇见工程约束',
    paragraphs: [
      '好看只是起点。在真实项目里，创意必须在交互流畅度、信息可读性与开发成本之间找到精准平衡。',
      '我会先用低保真黑白块面验证版式节奏，再逐层叠加色彩、材质与微动效，确保每一个视觉决策都有据可依。',
      '这种“先骨架、后血肉”的工作方式，也直接延伸到了我的数据分析与产品调研流程中。',
    ],
  },
  overlapTopImg: {
    id: 'img-08',
    fig: 'FIG. 08',
    label: 'DETAIL A · 局部占位',
    ratio: '1 : 1',
    caption: '界面局部细节特写',
    artBg: 'linear-gradient(135deg, #1b2a4a 0%, #4361ee 55%, #4cc9f0 100%)',
    artAccent: '#4cc9f0',
    artAccent2: '#f72585',
  } satisfies PlaceholderImageSpec,
  overlapBotImg: {
    id: 'img-09',
    fig: 'FIG. 09',
    label: 'DETAIL B · 局部占位',
    ratio: '1 : 1',
    caption: '材质与光影迭代稿',
    artBg: 'linear-gradient(135deg, #3c1f16 0%, #d97706 54%, #fde047 100%)',
    artAccent: '#fde047',
    artAccent2: '#fb923c',
  } satisfies PlaceholderImageSpec,
};

// Spread 04（对应参考图第 9 页：上下两排错落竖图与裸排文字长廊，收束进入数据魔方）
export const spread04 = {
  topRow: {
    img1: {
      id: 'img-10',
      fig: 'FIG. 10',
      label: 'POSTER 01 · 竖图占位',
      ratio: '3 : 4',
      caption: '活动主视觉海报',
      artBg: 'linear-gradient(155deg, #27153d 0%, #9333ea 52%, #fb7185 100%)',
      artAccent: '#fb7185',
      artAccent2: '#c084fc',
    } satisfies PlaceholderImageSpec,
    pill: {
      tag: 'ARCHIVE',
      text: '视觉归档 · 01—05',
    },
    img2: {
      id: 'img-11',
      fig: 'FIG. 11',
      label: 'POSTER 02 · 竖图占位',
      ratio: '3 : 4',
      caption: '品牌延展物料',
      artBg: 'linear-gradient(155deg, #13312d 0%, #0d9488 55%, #6ee7b7 100%)',
      artAccent: '#6ee7b7',
      artAccent2: '#dfc052',
    } satisfies PlaceholderImageSpec,
    midNote: {
      tag: 'INSIGHT',
      title: '不止于静态画面',
      text: '每次视觉迭代后，都会同步回收点击率、停留时长与用户反馈，让创意持续进化。',
    },
    img3: {
      id: 'img-12',
      fig: 'FIG. 12',
      label: 'POSTER 03 · 竖图占位',
      ratio: '3 : 4',
      caption: '新媒体封面矩阵',
      artBg: 'linear-gradient(155deg, #3f1824 0%, #e11d48 52%, #fb923c 100%)',
      artAccent: '#fda4af',
      artAccent2: '#fbbf24',
    } satisfies PlaceholderImageSpec,
  },
  botRow: {
    sqNote: {
      tag: 'DATA HINT',
      metric: '20+',
      text: '份视觉与交互提案沉淀',
    },
    img4: {
      id: 'img-13',
      fig: 'FIG. 13',
      label: 'POSTER 04 · 竖图占位',
      ratio: '3 : 4',
      caption: '移动端原型界面',
      artBg: 'linear-gradient(155deg, #172554 0%, #2563eb 54%, #38bdf8 100%)',
      artAccent: '#60a5fa',
      artAccent2: '#dfc052',
    } satisfies PlaceholderImageSpec,
    midNote: {
      tag: 'BRIDGE',
      title: '理性与感性同频',
      text: '创意负责打开想象空间，数据负责校准方向坐标。',
    },
    img5: {
      id: 'img-14',
      fig: 'FIG. 14',
      label: 'POSTER 05 · 竖图占位',
      ratio: '3 : 4',
      caption: '信息图表与可视化',
      artBg: 'linear-gradient(155deg, #1e293b 0%, #10b981 55%, #dfc052 100%)',
      artAccent: '#dfc052',
      artAccent2: '#34d399',
    } satisfies PlaceholderImageSpec,
    closingNote: {
      tag: 'NEXT CHAPTER',
      title: '进入 02 数据魔方 →',
      text: '当视觉叙事完成铺垫，继续向下滚动，翻转魔方进入数据与调研章节。',
    },
  },
};
