// Mode 2 (RECRUITER) 结构化简历数据
// 零编造红线：未确认信息一律使用 PENDING 占位，便于后续按投递方向快速替换

export const PENDING = '[ 待填入 ]';

export type TrackId = 'frontend' | 'product' | 'design-eng';

export interface RoleTrack {
  id: TrackId;
  label: string;
  headlinePrefix: string;
  headlineAccent: string;
  headlineSuffix: string;
  summary: string;
  focusTags: string[];
}

export interface StillLifeProp {
  id: string;
  code: string;
  name: string;
  note: string;
  src: string;
}

export const resumeProfile = {
  brand: 'YUBAI.',
  displayName: '[ 待填入 · 姓名 ]',
  handle: 'YUBAI-MEMORY · MODE 02',
  status: 'OPEN TO 2026 OPPORTUNITIES',
  location: '[ 待填入 · 城市 ]',
  email: PENDING,
  phone: PENDING,
  github: PENDING,
  pdfUrl: '#',
  pdfStatus: PENDING,
  anchors: [
    { id: 'hero', label: '00 概览' },
    { id: 'about', label: '01 个人' },
    { id: 'skills', label: '02 技能' },
    { id: 'projects', label: '03 项目' },
    { id: 'experience', label: '04 实习' },
    { id: 'notes', label: '05 短文' },
  ],
};

export const roleTracks: RoleTrack[] = [
  {
    id: 'frontend',
    label: '前端开发',
    headlinePrefix: '偏爱秩序与',
    headlineAccent: 'tactile',
    headlineSuffix: '交互的前端开发者',
    summary: '[ 待填入 · 面向前端岗位的一句话核心优势，如工程架构、动效还原与性能体验 ]',
    focusTags: ['Astro', 'React', 'TypeScript', 'GSAP'],
  },
  {
    id: 'design-eng',
    label: '设计工程',
    headlinePrefix: '把设计系统做成',
    headlineAccent: 'playable',
    headlineSuffix: '界面的设计工程师',
    summary: '[ 待填入 · 面向设计工程岗位的一句话核心优势，如 Token 体系、微交互手感与原型落地 ]',
    focusTags: ['Design System', 'GSAP', 'CSS Architecture', 'Figma'],
  },
  {
    id: 'product',
    label: '产品 / AI 方向',
    headlinePrefix: '用工程直觉推进',
    headlineAccent: 'concrete',
    headlineSuffix: '产品落地的创作者',
    summary: '[ 待填入 · 面向产品/AI 岗位的一句话核心优势，如智能体实战、快速验证与叙事表达 ]',
    focusTags: ['AI Agent', 'Prototype', 'User Flow', 'Storytelling'],
  },
];

// P02 静物展示窗：直接复用 Story 模式桌面资产
export const stillLifeProps: StillLifeProp[] = [
  {
    id: 'headphones',
    code: 'PROP 01 / 04',
    name: '15C 头戴耳机',
    note: '↑ focus gear · story desk',
    src: '/assets/prop-headphones-15c.webp',
  },
  {
    id: 'ipad',
    code: 'PROP 02 / 04',
    name: '贴纸平板',
    note: '↑ wireframes & sketchbook',
    src: '/assets/prop-ipad-stickers.webp',
  },
  {
    id: 'tote',
    code: 'PROP 03 / 04',
    name: 'JOJO 帆布包',
    note: '↑ daily carry · interview kit',
    src: '/assets/prop-tote-jojo.webp',
  },
  {
    id: 'badge',
    code: 'PROP 04 / 04',
    name: 'MBAC 徽章',
    note: '↑ tiny collectible pin',
    src: '/assets/prop-badge-mbac.webp',
  },
];

// 保留已确认的 4 个核心项目索引，供首屏 Bento 计数与后续模块 03 复用
export const projectIndexCount = '04';

export const upcomingModules = [
  { code: '01', title: '个人简介与定位', desc: '教育背景、核心标签与工作方式' },
  { code: '02', title: '技能矩阵（联动高亮）', desc: '点击技能胶囊，联动高亮下方匹配项目卡片' },
  { code: '03', title: '核心项目（4 个案例）', desc: '校园智能体竞赛 / AIRP OS / WorkBuddy / 自制网站代 PPT' },
  { code: '04', title: '实习与实践经历', desc: '时间线与关键产出指标' },
  { code: '05', title: '短文与方法论抽屉', desc: '点击侧滑展开，不打断扫读进度' },
  { code: '06', title: '联系转化与简历 PDF', desc: '一键复制邮箱 / 下载 PDF / 返回 STORY' },
];

export interface ProjectCase {
  code: string;
  id: string;
  title: string;
  category: 'ai' | 'frontend' | 'design' | 'narrative';
  categoryLabel: string;
  role: string;
  period: string;
  summary: string;
  highlights: string[];
  tags: string[];
  accent: 'yellow' | 'blue' | 'ink';
}

export interface InternshipItem {
  code: string;
  company: string;
  role: string;
  period: string;
  location: string;
  summary: string;
  outcomes: string[];
  tags: string[];
}

export interface CampusItem {
  code: string;
  kind: string;
  title: string;
  role: string;
  period: string;
  detail: string;
}

export interface EducationItem {
  code: string;
  school: string;
  major: string;
  degree: string;
  period: string;
  gpaOrRank: string;
  courses: string[];
  honors: string[];
}

export const projectFilterTabs = [
  { id: 'all', label: '全部 04' },
  { id: 'ai', label: 'AI 智能体' },
  { id: 'design', label: '设计系统' },
  { id: 'frontend', label: '前端工程' },
  { id: 'narrative', label: '产品叙事' },
] as const;

export const projectCases: ProjectCase[] = [
  {
    code: 'PRJ · 01',
    id: 'campus-agent',
    title: '校园智能体竞赛',
    category: 'ai',
    categoryLabel: 'AI AGENT · COMPETITION',
    role: '[ 待填入 · 担任角色 ]',
    period: '[ 待填入 · 时间 ]',
    summary: '[ 待填入 · 面向校园场景的智能体设计与工作流编排，解决的核心痛点与落地形式 ]',
    highlights: [
      '[ 待填入 · 核心工作流 / Prompt 与工具编排亮点 ]',
      '[ 待填入 · 竞赛结果 / 评审反馈或量化指标 ]',
    ],
    tags: ['AI Agent', 'Workflow', 'Prompt', 'Prototype'],
    accent: 'yellow',
  },
  {
    code: 'PRJ · 02',
    id: 'airp-os',
    title: 'AIRP OS',
    category: 'design',
    categoryLabel: 'SYSTEM · INTERFACE',
    role: '[ 待填入 · 担任角色 ]',
    period: '[ 待填入 · 时间 ]',
    summary: '[ 待填入 · OS 级概念界面与信息架构设计，探索多任务窗口、视觉秩序与交互手感 ]',
    highlights: [
      '[ 待填入 · 设计系统 / 视觉规范与关键界面产出 ]',
      '[ 待填入 · 交互原型验证或核心创新点 ]',
    ],
    tags: ['Design System', 'UI/UX', 'Figma', 'Interaction'],
    accent: 'blue',
  },
  {
    code: 'PRJ · 03',
    id: 'workbuddy',
    title: 'WorkBuddy',
    category: 'narrative',
    categoryLabel: 'PRODUCT · COLLAB',
    role: '[ 待填入 · 担任角色 ]',
    period: '[ 待填入 · 时间 ]',
    summary: '[ 待填入 · 聚焦办公协作或效率提升的产品/智能体工具，从需求洞察到方案闭环 ]',
    highlights: [
      '[ 待填入 · 用户调研 / 核心功能定义与流程拆解 ]',
      '[ 待填入 · 实际产出物与验证反馈 ]',
    ],
    tags: ['Product', 'AI Workflow', 'Research', 'User Flow'],
    accent: 'ink',
  },
  {
    code: 'PRJ · 04',
    id: 'web-instead-ppt',
    title: '自制网站代 PPT',
    category: 'frontend',
    categoryLabel: 'FRONTEND · STORYTELLING',
    role: '独立设计与前端实现',
    period: '2026',
    summary: '用可交互的漫画叙事网站替代传统静态 PPT，在统一视觉与动效体系下完成个人能力与作品的结构化呈现。',
    highlights: [
      '基于 Astro + GSAP + Three.js 构建 3D 魔方能力舞台与漫画分镜目录',
      '双模式架构（STORY 叙事流 / RECRUITER 极速目录）兼顾表达与招聘扫读效率',
    ],
    tags: ['Astro', 'GSAP', 'Three.js', 'TypeScript'],
    accent: 'yellow',
  },
];

export const internshipItems: InternshipItem[] = [
  {
    code: 'INT · 01',
    company: '[ 待填入 · 公司 / 团队名称 ]',
    role: '[ 待填入 · 实习岗位 ]',
    period: '[ 待填入 · 202X.XX — 202X.XX ]',
    location: '[ 待填入 · 城市 ]',
    summary: '[ 待填入 · 一句话概括实习期间的核心业务方向与职责定位 ]',
    outcomes: [
      '[ 待填入 · 关键产出 01：具体做了什么、用了什么方法或工具 ]',
      '[ 待填入 · 关键产出 02：量化结果、效率提升或团队采纳情况 ]',
    ],
    tags: ['[ 待填入 · 技能标签 1 ]', '[ 待填入 · 技能标签 2 ]', '[ 待填入 · 技能标签 3 ]'],
  },
  {
    code: 'INT · 02',
    company: '[ 待填入 · 第二段实习（如无可删减） ]',
    role: '[ 待填入 · 实习岗位 ]',
    period: '[ 待填入 · 202X.XX — 202X.XX ]',
    location: '[ 待填入 · 城市 ]',
    summary: '[ 待填入 · 业务背景与主要交付内容占位 ]',
    outcomes: [
      '[ 待填入 · 关键产出与数据指标占位 ]',
    ],
    tags: ['[ 待填入 · 技能标签 ]'],
  },
];

export const campusItems: CampusItem[] = [
  {
    code: 'CMP · 01',
    kind: '社团 / 学生组织',
    title: '[ 待填入 · 社团或组织名称 ]',
    role: '[ 待填入 · 担任职务 ]',
    period: '[ 待填入 · 年份 ]',
    detail: '[ 待填入 · 主导或参与的活动策划、新媒体物料、视觉输出或跨团队协同事项 ]',
  },
  {
    code: 'CMP · 02',
    kind: '竞赛 / 荣誉实践',
    title: '校园智能体竞赛 · [ 待填入 · 奖项等级 ]',
    role: '[ 待填入 · 队长 / 核心成员 ]',
    period: '[ 待填入 · 年份 ]',
    detail: '[ 待填入 · 竞赛选题方向、团队分工及最终获奖/答辩表现 ]',
  },
];

export const educationItems: EducationItem[] = [
  {
    code: 'EDU · 01',
    school: '[ 待填入 · 学校名称 ]',
    major: '[ 待填入 · 专业名称 ]',
    degree: '[ 待填入 · 本科 / 学历层次 ]',
    period: '[ 待填入 · 202X — 202X ]',
    gpaOrRank: '[ 待填入 · GPA / 专业排名 ]',
    courses: [
      '[ 待填入 · 核心课程 1 ]',
      '[ 待填入 · 核心课程 2 ]',
      '[ 待填入 · 核心课程 3 ]',
      '[ 待填入 · 核心课程 4 ]',
    ],
    honors: [
      '[ 待填入 · 奖学金 / 荣誉称号 ]',
      '[ 待填入 · 相关证书或语言成绩 ]',
    ],
  },
];

export interface TimelineEvent {
  id: string;
  num: string;
  year: string;
  dateLabel: string;
  kind: 'project' | 'internship' | 'campus';
  kindLabel: string;
  action: 'project' | 'internship' | 'campus';
  emoji: string;
  kaomoji: string;
  accent: 'yellow' | 'blue' | 'ink';
  title: string;
  subtitle: string;
  summary: string;
  highlights: string[];
  tags: string[];
  image: string;
  flippable?: boolean;
}

// 三大经历统一时间轴（按真实时间混排，后续直接调整此数组顺序与日期即可重排整条横卷）
export const timelineEvents: TimelineEvent[] = [
  {
    id: 'tl-campus-club',
    num: '1',
    year: '2023',
    dateLabel: '2023 · [ 待填入月份 ]',
    kind: 'campus',
    kindLabel: '04 CAMPUS',
    action: 'campus',
    emoji: '🏆',
    kaomoji: '✧(≖ ◡ ≖✿)',
    accent: 'ink',
    title: '[ 待填入 · 社团 / 学生组织 ]',
    subtitle: '[ 待填入 · 担任职务 ]',
    summary: '[ 待填入 · 校园阶段起步：主导或参与的活动策划、视觉物料与跨团队协同 ]',
    highlights: [
      '[ 待填入 · 代表性校园活动或物料产出 ]',
      '[ 待填入 · 团队协作与组织规模 ]',
    ],
    tags: ['Campus', 'Visual', 'Teamwork'],
    image: '/assets/v2/PICKUP.webp',
  },
  {
    id: 'tl-proj-agent',
    num: '2',
    year: '2024',
    dateLabel: '2024 · [ 待填入月份 ]',
    kind: 'project',
    kindLabel: '02 PROJECT · 01',
    action: 'project',
    emoji: '🚀',
    kaomoji: '(•̀ᴗ•́)و ̑̑',
    accent: 'yellow',
    title: '校园智能体竞赛',
    subtitle: '[ 待填入 · 队长 / 核心成员 ]',
    summary: '[ 待填入 · 面向校园场景的智能体设计与工作流编排，解决的核心痛点与落地形式 ]',
    highlights: [
      '[ 待填入 · 核心工作流 / Prompt 与工具编排亮点 ]',
      '[ 待填入 · 竞赛奖项 / 评审反馈或量化指标 ]',
    ],
    tags: ['AI Agent', 'Workflow', 'Prompt', 'Competition'],
    image: '/assets/v2/MINDSCAPE.webp',
  },
  {
    id: 'tl-proj-airp',
    num: '3',
    year: '2024',
    dateLabel: '2024 · [ 待填入月份 ]',
    kind: 'project',
    kindLabel: '02 PROJECT · 02',
    action: 'project',
    emoji: '🧩',
    kaomoji: '(ง •̀_•́)ง',
    accent: 'yellow',
    title: 'AIRP OS',
    subtitle: '[ 待填入 · 担任角色 ]',
    summary: '[ 待填入 · OS 级概念界面与信息架构设计，探索多任务窗口、视觉秩序与交互手感 ]',
    highlights: [
      '[ 待填入 · 设计系统 / 视觉规范与关键界面产出 ]',
      '[ 待填入 · 交互原型验证或核心创新点 ]',
    ],
    tags: ['Design System', 'UI/UX', 'Figma', 'Interaction'],
    image: '/assets/08-ipad-stickers.webp',
  },
  {
    id: 'tl-intern-01',
    num: '4',
    year: '2025',
    dateLabel: '2025 · [ 待填入月份 ]',
    kind: 'internship',
    kindLabel: '03 INTERNSHIP · 01',
    action: 'internship',
    emoji: '💼',
    kaomoji: '(￣^￣)ゞ',
    accent: 'blue',
    title: '[ 待填入 · 第一段实习公司 / 团队 ]',
    subtitle: '[ 待填入 · 实习岗位 · 城市 ]',
    summary: '[ 待填入 · 一句话概括实习期间的核心业务方向与职责定位 ]',
    highlights: [
      '[ 待填入 · 关键产出 01：具体做了什么、用了什么方法或工具 ]',
      '[ 待填入 · 关键产出 02：量化结果、效率提升或团队采纳情况 ]',
    ],
    tags: ['Internship', '[ 待填入 · 技能 1 ]', '[ 待填入 · 技能 2 ]'],
    image: '/assets/09-intern-cubicle.webp',
    flippable: true,
  },
  {
    id: 'tl-proj-workbuddy',
    num: '5',
    year: '2025',
    dateLabel: '2025 · [ 待填入月份 ]',
    kind: 'project',
    kindLabel: '02 PROJECT · 03',
    action: 'project',
    emoji: '⚡',
    kaomoji: '(•̀ᴗ•́)و ̑̑',
    accent: 'yellow',
    title: 'WorkBuddy',
    subtitle: '[ 待填入 · 担任角色 ]',
    summary: '[ 待填入 · 聚焦办公协作或效率提升的产品/智能体工具，从需求洞察到方案闭环 ]',
    highlights: [
      '[ 待填入 · 用户调研 / 核心功能定义与流程拆解 ]',
      '[ 待填入 · 实际产出物与验证反馈 ]',
    ],
    tags: ['Product', 'AI Workflow', 'Research', 'User Flow'],
    image: '/assets/v2/DESK.webp',
  },
  {
    id: 'tl-intern-02',
    num: '6',
    year: '2025',
    dateLabel: '2025 · [ 待填入月份 ]',
    kind: 'internship',
    kindLabel: '03 INTERNSHIP · 02',
    action: 'internship',
    emoji: '📐',
    kaomoji: '(￣^￣)ゞ',
    accent: 'blue',
    title: '[ 待填入 · 第二段实习（如无可删减） ]',
    subtitle: '[ 待填入 · 实习岗位 · 城市 ]',
    summary: '[ 待填入 · 业务背景与主要交付内容占位 ]',
    highlights: [
      '[ 待填入 · 关键产出与数据指标占位 ]',
    ],
    tags: ['Internship', '[ 待填入 · 技能 ]'],
    image: '/assets/shot-06-desk-papers.webp',
    flippable: true,
  },
  {
    id: 'tl-proj-site',
    num: '7',
    year: '2026',
    dateLabel: '2026 · NOW',
    kind: 'project',
    kindLabel: '02 PROJECT · 04',
    action: 'project',
    emoji: '✨',
    kaomoji: 'ヾ(◍°∇°◍)ﾉﾞ',
    accent: 'yellow',
    title: '自制网站代 PPT',
    subtitle: '独立设计与前端实现',
    summary: '用可交互的漫画叙事网站替代传统静态 PPT，在统一视觉与动效体系下完成个人能力与作品的结构化呈现。',
    highlights: [
      '基于 Astro + GSAP + Three.js 构建 3D 魔方能力舞台与单轨横向时间轴',
      '双模式架构（STORY 叙事流 / RECRUITER 极速目录）兼顾表达与招聘扫读效率',
    ],
    tags: ['Astro', 'GSAP', 'Three.js', 'TypeScript'],
    image: '/assets/10-hero-style-ref.webp',
  },
];

export const selfReviewData = {
  quote: '[ 待填入 · 一句话总结你的工作方式与核心竞争力，例如：习惯用设计直觉拆解复杂问题，并用工程或 AI 工具快速把想法推到可验证的落地状态。 ]',
  pillars: [
    {
      code: '01',
      title: '执行力',
      en: 'EXECUTION',
      desc: '[ 待填入 · 从接到模糊需求到拆解排期、按时交付的真实案例或习惯描述 ]',
      accent: 'yellow' as const,
    },
    {
      code: '02',
      title: '自驱落地',
      en: 'SELF-DRIVEN',
      desc: '[ 待填入 · 主动学习新工具（如 AI / 前端动效 / 数据分析）并转化为实际作品的能力 ]',
      accent: 'blue' as const,
    },
    {
      code: '03',
      title: '审美洁癖',
      en: 'CRAFT & TASTE',
      desc: '[ 待填入 · 对版式秩序、视觉细节、交互手感的坚持与把关标准 ]',
      accent: 'ink' as const,
    },
    {
      code: '04',
      title: '[ 待填入 · 第四特质 ]',
      en: 'CORE TRAIT',
      desc: '[ 待填入 · 补充一项面向目标岗位的核心特质，如跨界沟通 / 复盘沉淀 ]',
      accent: 'yellow' as const,
    },
  ],
};
