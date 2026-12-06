// Page 01 · Hero 首屏 + RECRUITER 视图数据
// 零编造红线：未确认的信息一律使用 PENDING 占位

export const PENDING = '[ 待填入 ]';

export const nav = {
  brand: 'YUBAI.',
  links: [
    { label: 'Story', href: '#next', action: 'story', target: 'story' },
    { label: '3D Skills', href: '/recruiter/#recruiter-strengths-intro', action: 'recruiter', target: 'strengths-intro' },
    { label: 'Projects', href: '/recruiter/?target=projects', action: 'recruiter', target: 'projects' },
    { label: 'Contact', href: '/recruiter/?target=contact', action: 'recruiter', target: 'contact' },
  ],
  recruiterLinks: [
    { label: '目录 Directory', href: '#recruiter-top', action: 'recruiter', target: 'top' },
    { label: '3D 能力魔方', href: '#recruiter-strengths-intro', action: 'recruiter', target: 'strengths-intro' },
    { label: '经历时间轴', href: '#recruiter-experience-hub', action: 'recruiter', target: 'projects' },
    { label: '联系 / PDF', href: '#recruiter-contact', action: 'recruiter', target: 'contact' },
  ],
} as const;

export const hero = {
  titleTime: '14:30',
  titleWord: 'INTERVIEW',
  srSummary: '正午午睡，14:30 面试。滚动唤醒故事。',
  cta: 'Scroll to wake',
  bg: { src: '/assets/v2/13B.webp', width: 1600, height: 900 },
  fg: { src: '/assets/v2/hero-fg-13b.webp', width: 1600, height: 900 },
};

export type StickerId = 'starburst' | 'polaroid' | 'sleepy' | 'clock' | 'battery';
export type StickerLayer = 'back' | 'mid';

export interface StickerData {
  id: StickerId;
  layer: StickerLayer;
  label: string; // 无障碍名称
  egg: string; // 彩蛋气泡
  rotate: number; // 初始倾角（deg）
  floatDuration: number; // 待机呼吸周期（s）
  // 桌面：相对于 16:9 场景的百分比坐标
  desktop: { x: number; y: number };
  // 移动：相对于 Hero 视口的安全带坐标
  mobile: { x: number; y: number };
  bubbleSide: 'left' | 'right';
}

export const stickers: StickerData[] = [
  // L1-a · z-15 后层氛围/涂鸦贴纸（位于后景之上、14:30 INTERVIEW 之下）
  {
    id: 'starburst',
    layer: 'back',
    label: '手绘爆炸星芒贴纸',
    egg: '午休警报拉响前的最后一秒松弛',
    rotate: 12,
    floatDuration: 4.8,
    desktop: { x: 84.5, y: 12.5 },
    mobile: { x: 75, y: 27.5 },
    bubbleSide: 'left',
  },
  {
    id: 'polaroid',
    layer: 'back',
    label: '房间拍立得照片贴纸',
    egg: '13:14 房间快照 · 窗外正午晴光',
    rotate: -11,
    floatDuration: 5.1,
    desktop: { x: 8.2, y: 34.5 },
    mobile: { x: 4, y: 25.5 },
    bubbleSide: 'right',
  },
  // L1-b · z-25 中层核心状态贴纸（压在巨字之上、被前景人物与书桌 z-30 遮挡）
  {
    id: 'sleepy',
    layer: 'mid',
    label: 'SLEEPY MODE 贴纸',
    egg: '午睡已离线 · 距离面试还剩 76 分钟',
    rotate: -6,
    floatDuration: 3.6,
    desktop: { x: 22.8, y: 40.5 },
    mobile: { x: 5, y: 11.5 },
    bubbleSide: 'right',
  },
  {
    id: 'clock',
    layer: 'mid',
    label: '13:14 剧情时钟贴纸',
    egg: '剧情时钟锁定 13:14 · 手机已经震了三次',
    rotate: -5,
    floatDuration: 4.1,
    desktop: { x: 19.5, y: 55.5 },
    mobile: { x: 37, y: 21.5 },
    bubbleSide: 'right',
  },
  {
    id: 'battery',
    layer: 'mid',
    label: 'low-battery 低电贴纸',
    egg: '电量告急 · 人也只剩 4%',
    rotate: 6,
    floatDuration: 4.5,
    desktop: { x: 72.5, y: 42.5 },
    mobile: { x: 61, y: 11 },
    bubbleSide: 'left',
  },
];

export const nextScreen = {
  kicker: 'NEXT · SHOT 01',
  title: '下一屏：镜 01 手机震动漫画分镜',
  note: '正在准备中 · 此处为过渡占位区',
};

// ---------------- RECRUITER ----------------

export const recruiter = {
  eyebrow: 'RECRUITER · 极速简历视图',
  name: '[ 待填入 · 姓名 ]',
  tagline: '[ 待填入 · 幕 0 一句话自我定位 ]',
  contacts: [
    { label: '邮箱', value: PENDING },
    { label: '电话', value: PENDING },
    { label: 'GitHub', value: PENDING },
  ],
  pdf: { label: '简历 PDF', value: PENDING },
  backLabel: '返回 STORY 叙事模式',
  projects: [
    {
      index: '01',
      name: '校园智能体竞赛',
      role: '团队赛 · 组员中途撂挑子后，大半由本人独力扛下',
      fields: [
        { k: '负责内容', v: PENDING },
        { k: '技术栈', v: PENDING },
        { k: '成果与数据', v: PENDING },
      ],
      tone: 'mist',
    },
    {
      index: '02',
      name: 'AIRP OS',
      role: '项目定位 · [ 待填入 ]',
      fields: [
        { k: '负责内容', v: PENDING },
        { k: '技术栈', v: PENDING },
        { k: '成果与数据', v: PENDING },
      ],
      tone: 'lilac',
    },
    {
      index: '03',
      name: 'WorkBuddy',
      role: '项目定位 · [ 待填入 ]',
      fields: [
        { k: '负责内容', v: PENDING },
        { k: '技术栈', v: PENDING },
        { k: '成果与数据', v: PENDING },
      ],
      tone: 'mint',
    },
    {
      index: '04',
      name: '自制网站代 PPT',
      role: '用自制网站代替 PPT 完成展示，被当众夸',
      fields: [
        { k: '场景', v: PENDING },
        { k: '技术栈', v: PENDING },
        { k: '反馈与数据', v: PENDING },
      ],
      tone: 'butter',
    },
  ],
  sections: [
    {
      id: 'edu',
      title: '教育背景',
      rows: [
        { k: '学校 / 专业', v: PENDING },
        { k: '学历 / 时间段', v: PENDING },
      ],
    },
    {
      id: 'skills',
      title: '核心技能',
      rows: [
        { k: '技术栈', v: PENDING },
        { k: '工具 / 其他', v: PENDING },
      ],
    },
    {
      id: 'intern',
      title: '实习经历',
      rows: [
        { k: '公司 / 岗位', v: PENDING },
        { k: '时间段 / 职责', v: PENDING },
      ],
    },
    {
      id: 'campus',
      title: '校园经历',
      rows: [
        { k: '社团 / 活动', v: PENDING },
        { k: '角色 / 收获', v: PENDING },
      ],
    },
    {
      id: 'about',
      title: '个人评价',
      rows: [
        { k: '核心特质', v: PENDING },
        { k: '自我总结', v: PENDING },
      ],
    },
  ],
} as const;
