// 开场漫画态分镜原型数据（v3 · Hero 单图顺滑变形入 P13 + 图二独立漫画框 + 全局黄蓝连续脊线 + P14 后手机升起 + P15 双格收拾&3D视频）

export const comicMeta = {
  routeTitle: 'YUBAI. · 满屏连贯分镜原型 v3（Hero 变形 → P13 → P14+手机 → P15 收拾/3D视频）',
  actLabel: 'ACT 00 // 13:14 WAKE-UP SEQUENCE',
  marqueeShock: '// 13:14!! // 76 MINUTES TO 14:30 INTERVIEW // WAKE UP // MOVE NOW //',
};

export const page13Data = {
  left: {
    code: '13-A',
    badge: '6fps 抽帧震动',
    sfx: 'BZZZ—',
    title: '桌面手机连环震动',
    sub: '木桌角落 · 屏幕骤亮弹出一条提醒缩略',
    notifTitle: '日程提醒 · 14:30 面试',
    notifTime: '13:14',
    image: '/assets/shot-13a-phone-buzz-3d.jpg',
  },
  center: {
    code: '13-B',
    badge: 'HERO 画面自然入框',
    caption: '正午斜光 · 抱着枕头趴睡的桌面主视角',
  },
  right: {
    code: '13-C',
    badge: '2.5D 指针深景',
    sfx: 'TAP / SHOVE',
    title: '迷糊瞥一眼，反手按掉',
    sub: '「先滑掉……再眯五分钟就好……」',
    image: '/assets/shot-13c-push-phone-3d.jpg',
  },
  pillTopLeft: {
    tag: '13:14 · BUZZ',
    text: '手机在桌角疯狂震动，屏幕弹出「14:30 面试」缩略通知……',
  },
  pillBottomRight: {
    tag: 'DISMISS ->',
    text: '半睁眼反手按掉通知，头又埋回枕头里。',
  },
};

export const page14Data = {
  topV: {
    code: '14-A',
    badge: '房间角落特写',
    title: '正午斜光 · 窗台与书桌杂物',
    sub: '黑胶唱片、未收的作品集草稿、滴答走动的座钟',
    image: '/assets/shot-14a-noon-desk-3d.jpg',
  },
  left: {
    code: '14-B',
    badge: '瞬间卡壳',
    sfx: 'WAIT…',
    title: '大脑延迟 0.5 秒突然惊醒',
    sub: '「等等……刚刚亮屏那串数字，是 13:14？！」',
    image: '/assets/shot-14b-waking-grope-3d.jpg',
  },
  right: {
    code: '14-C',
    badge: '猛然抬头',
    sfx: 'SNAP!!',
    title: '一把掀开枕头猛抬头',
    sub: '眼镜滑到鼻梁一半，反手捞向桌边手机',
    image: '/assets/shot-05-wake-shock-3d.jpg',
  },
  pillLeft: {
    tag: 'HOLD ON…',
    text: '等等……刚才按掉的通知，写的是今天下午两点半？！',
  },
  pillRight: {
    tag: 'SNAP UP!',
    text: '猛然抬头抓过手机——眼镜直接滑到鼻梁一半。',
  },
};

export const page14Phone = {
  time: '13:14',
  date: '周六 · 正午午休',
  app: '日程提醒 · 紧急',
  heading: '14:30 面试',
  detail: '距开始仅剩 76 分钟 · 通勤 40 分钟 + 整理作品集资料',
  alertBanner: '14:30 INTERVIEW · 76 MIN LEFT!',
  pillTopRight: '13:14 // 距离 14:30 面试只剩 76 分钟!!',
  pillBottomLeft: '换衣服 + 找眼镜 + 带齐 4 份纸质资料 + 赶地铁……',
};

export const page15Data = {
  left: {
    code: '15-A',
    badge: '2D 漫画分镜 · 收拾东西',
    sfx: 'GRAB ALL!!',
    title: '狂扫桌面 · 4 份资料全塞进包',
    sub: 'iPad、15¢ 耳机、JOJO 帆布包、4 份色标纸质作品集一把捞起',
    image: '/assets/shot-06-desk-papers.webp',
    checklist: [
      { label: '01 个人与教育', color: 'cobalt' },
      { label: '02 实习与撞墙', color: 'alert' },
      { label: '03 核心作品集', color: 'yellow' },
      { label: '04 校园与自评', color: 'mint' },
    ],
  },
  right: {
    code: '15-B',
    badge: '3D 画风动作分镜位',
    hudTop: 'REC ● 24FPS // 3D MOTION KEYFRAME',
    title: '扑倒抢救 4 份文件 · 衔接三渲二特写',
    sub: 'Stylized 3D 潮玩质感试看图已接入，紧接下方 P5R 总攻击式三渲二大特写',
    ctaTag: 'NEXT BEAT -> P5R 3D→2D ALL-OUT CUT-IN',
    image: '/assets/shot-03-trip-fall-3d.jpg',
  },
};

export const page16Finisher = {
  code: 'MINDSCAPE CINEMA // 绝区零影画节点交互（01–04）',
  image: '/assets/shot-04-shock-face.webp',
  pixelTitleTop: '13:14!!',
  pixelTitleSub: 'WAKE UP!',
  slamZh: '要迟到了!!',
  badgeLabel: '4% BATT // 15¢ HP',
};

export interface MindscapeNode {
  id: string;
  num: string;
  en: string;
  zh: string;
  accent: 'cobalt' | 'yellow' | 'alert' | 'mint';
  headline: string;
  summary: string;
  bullets: string[];
  tags: string[];
}

export const mindscapeNodes: MindscapeNode[] = [
  {
    id: 'identity',
    num: '01',
    en: 'WHO AM I',
    zh: '身份卡片',
    accent: 'cobalt',
    headline: 'YUBAI // 22岁 · 交互设计与前端交叉创作者',
    summary:
      '喜欢把漫画分镜、潮玩实体材质感与高性能 Web 动效揉进同一个视口，让信息像故事一样自然展开。',
    bullets: [
      '角色锚点：黑色三七分狼尾、银丝细框眼镜、15¢ 头戴耳机、JOJO 帆布包',
      '核心信条：叙事只是手段，信息清晰展示永远排在第一位',
    ],
    tags: ['Creative Dev', 'UI/UX', '22 y/o', 'Storyteller'],
  },
  {
    id: 'mindset',
    num: '02',
    en: 'DESIGN VOICE',
    zh: '创作理念',
    accent: 'yellow',
    headline: 'CONTROLLED CHAOS // 克制编辑感 × 街头爆色',
    summary:
      '日常阅读保持暖白纸面与细框秩序，仅在情绪峰值、交互彩蛋与贴纸瞬间释放高饱和视觉张力。',
    bullets: [
      '追求「翻开一本实体潮玩设定集」的触感与微阻尼反馈',
      '拒绝为了炫技而遮挡正文，所有动效服务于阅读节奏',
    ],
    tags: ['Editorial', 'Tactile UI', 'ZZZ Inspired'],
  },
  {
    id: 'status',
    num: '03',
    en: '13:14 STATUS',
    zh: '此刻状态',
    accent: 'alert',
    headline: 'WAKE UP SNAP // 距离 14:30 面试仅剩 76 分钟',
    summary:
      '刚从正午午睡中被手机闹铃震醒，大脑正在 0.5 秒内完成从「迷糊」到「全速冲刺」的模式切换。',
    bullets: [
      '当前电量：4% BATT // 当前装备：水洗炭灰短袖 + 黑绳手环',
      '下一步动作：扶正眼镜、再确认一眼手机，然后转向书桌收拾装备',
    ],
    tags: ['13:14', '76 MIN LEFT', 'High Alert'],
  },
  {
    id: 'traits',
    num: '04',
    en: 'PERSONAL TRAITS',
    zh: '性格标签',
    accent: 'mint',
    headline: 'DETAILS OBSESSED // 细节控与全链路推进者',
    summary:
      '既能坐在画板和分镜脚本前打磨视觉隐喻，也能在代码里把 `clip-path` 与物理拖拽曲线调到丝滑。',
    bullets: [
      '工作流偏好：先用原型验证节奏，再精修视觉资产与微交互',
      '正在寻找能一起做有趣数字产品的团队（欢迎切至 RECRUITER 模式）',
    ],
    tags: ['Prototype First', 'Motion Craft', 'Team Player'],
  },
];

export const postMindscapeBeats = [
  {
    code: 'BEAT 01',
    badge: '动作微调',
    title: '扶正滑落的银框眼镜',
    sub: '食指把歪在鼻梁一半的金属镜框推回正位，视野瞬间清晰。',
    tone: 'cobalt' as const,
  },
  {
    code: 'BEAT 02',
    badge: '二次确认',
    title: '再看一眼手机确认没看错',
    sub: '屏幕刺眼地写着「13:14 · 14:30 面试」——不是做梦，真的只剩 76 分钟！',
    tone: 'alert' as const,
  },
  {
    code: 'BEAT 03',
    badge: '视线切换',
    title: '猛地转头看向书桌',
    sub: '目光扫过桌上的学历资料、贴纸 iPad 与耳机——进入第一人称桌面整理！',
    tone: 'yellow' as const,
  },
];

export const deskExploreData = {
  narrativeTop: '视线扫向书桌——按住右侧「HOLD & MOVE」移动手掌，检查教育背景与技能装备。',
  zones: [
    {
      id: 'edu',
      badge: 'ZONE 01 // EDUCATION',
      title: '教育背景 · 学历与研究方向',
      accent: 'cobalt' as const,
      x: 24,
      y: 44,
      propImage: '/assets/prop-paper-sheet-1.png',
      propLabel: '学历档案 & 成绩单',
      school: '数字媒体艺术 / 人机交互方向（本科 / 2021–2025）',
      highlights: [
        '主修方向：交互设计系统、网页动态叙事、三维可视化与前端开发',
        '在校实践：主导 3 项跨学科创意网站与交互装置项目，获校级优秀毕设推荐',
        '研究兴趣：漫画分镜语汇在现代 Web 叙事中的可用性与阅读效率平衡',
      ],
      chips: ['GPA Top 10%', '数字媒体艺术', '交互设计', '跨学科毕设'],
    },
    {
      id: 'skills',
      badge: 'ZONE 02 // SKILL STACK',
      title: '技能特长 · 设计与工程双修',
      accent: 'yellow' as const,
      x: 72,
      y: 48,
      propImage: '/assets/prop-ipad-stickers.png',
      propLabel: '贴纸 iPad & 15¢ 耳机',
      school: '全链路落地能力：从分镜概念到高帧率前端交付',
      highlights: [
        '前端工程：Astro / React / TypeScript / Tailwind / CSS 现代布局与性能优化',
        '动效交互：GSAP (ScrollTrigger / Draggable) / 2.5D 指针视差 / 微交互手感调校',
        '视觉管线：Figma Design System / 风格化 3D PBR 提示词工程 / 分镜脚本编排',
      ],
      chips: ['Astro & TS', 'GSAP Motion', 'Figma System', 'AI Visual Pipeline'],
    },
  ],
};

export const rushTrioData = {
  panels: [
    {
      code: 'RUSH 01',
      badge: '拿资料 · 拿电脑',
      title: '狂扫桌面：4 份资料 + iPad 全塞进包',
      sub: '抓起贴满贴纸的 iPad、15¢ 耳机与 4 份色标纸质资料，一把塞进 JOJO 帆布包。',
      image: '/assets/shot-06-desk-papers.webp',
    },
    {
      code: 'RUSH 02',
      badge: '玄关穿鞋',
      title: '单脚踩鞋，手抓门把准备冲门',
      sub: '一脚刚踩进黑色运动鞋，肩挎鼓囊囊的帆布包，重心前倾跨向玄关地垫。',
      image: '/assets/shot-05-wake-shock-3d.jpg',
    },
    {
      code: 'RUSH 03',
      badge: '失衡摔倒',
      title: '脚下一滑扑倒！4 份资料扇形飞散',
      sub: '鞋带没系紧一脚绊倒，帆布包在半空甩开——4 份关键履历瞬间撒满地板！',
      image: '/assets/shot-03-trip-fall-3d.jpg',
    },
  ],
};

export const pickupItems = [
  { id: 'act-01', actLabel: '01 个人与教育', title: '教育背景与个人设定档案', x: 20, y: 66, rotate: -9, tone: 'mist' as const },
  { id: 'act-02', actLabel: '02 实习与撞墙', title: '真实项目踩坑与迭代复盘', x: 46, y: 74, rotate: 6, tone: 'butter' as const },
  { id: 'act-03', actLabel: '03 核心作品集', title: '代表作交互设计与工程实现', x: 74, y: 68, rotate: -4, tone: 'mint' as const },
  { id: 'act-04', actLabel: '04 校园与自评', title: '校园竞赛、协作与自我评估', x: 26, y: 26, rotate: 8, tone: 'lilac' as const },
];

export const exitEndData = {
  standUp: {
    code: 'FINAL 01',
    badge: '拾齐起身',
    title: '拍拍灰站起身，拎紧 JOJO 帆布包',
    sub: '4 份资料全部塞回包里，深吸一口气，抓起门把手。',
  },
  walkOut: {
    code: 'FINAL 02 // END',
    badge: '走出家门',
    title: '推门迎向正午暖光——赶往 14:30 面试现场',
    sub: '房门在身后轻轻合上，故事正式从房间走向真实世界。',
  },
};
