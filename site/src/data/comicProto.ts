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
    title: '桌角手机狂震，主打一个已读不回',
    sub: '谁大中午的夺命连环 call 啊……let me sleep bro。',
    notifTitle: '日程提醒 · 14:30 面试',
    notifTime: '13:14',
    image: '/assets/shot-13a-phone-buzz-3d.webp',
  },
  center: {
    code: '13-B',
    badge: 'HERO 画面自然入框',
    caption: '午休就趴十分钟，trust me bro。',
  },
  right: {
    code: '13-C',
    badge: '2.5D 指针深景',
    sfx: 'TAP / SHOVE',
    title: '眼都没睁全，反手先划掉',
    sub: '「5 more mins……天塌下来也别耽误我午睡。」',
    image: '/assets/shot-13c-push-phone-3d.webp',
  },
  pillTopLeft: {
    tag: '13:14 · BUZZ',
    text: '什么东西一直在桌角震？困得我 CPU 直接休眠……',
  },
  pillBottomRight: {
    tag: 'DISMISS ->',
    text: '反手划掉。主打一个松弛感（其实纯困）。',
  },
};

export const page14Data = {
  topV: {
    code: '14-A',
    badge: '房间角落特写',
    title: '安静得只剩座钟在滴答走',
    sub: '太阳都斜照到黑胶墙上了……等会儿，画风怎么突然不对劲？',
    image: '/assets/v2/14A.webp',
  },
  left: {
    code: '14-B',
    badge: '瞬间卡壳',
    sfx: 'WAIT…',
    title: '不是哥们……大脑延迟 0.5 秒宕机',
    sub: '「刚瞥见那行字，是不是写了两点半？！」',
    image: '/assets/shot-14b-waking-grope-3d.webp',
  },
  right: {
    code: '14-C',
    badge: '猛然抬头',
    sfx: 'SNAP!!',
    title: '完了，I’m cooked！！',
    sub: '一秒红温彻底清醒，眼镜都甩到鼻尖上了！',
    image: '/assets/shot-05-wake-shock-3d.webp',
  },
  pillLeft: {
    tag: 'HOLD ON…',
    text: '不是哥们，我刚才顺手划掉的不会是今天面试提醒吧？！',
  },
  pillRight: {
    tag: 'COOKED!!',
    text: 'We are SO cooked！！已经 13:14 了！！',
  },
};

export const page14Phone = {
  time: '13:14',
  date: '周六 · 正午午休',
  app: '日程提醒 · 紧急',
  heading: '14:30 面试',
  detail: '只剩 76 分钟 · 坐地铁就要 40 分钟，汗流浃背了老弟！',
  alertBanner: '14:30 INTERVIEW · 76 MIN LEFT!',
  pillTopRight: '13:14 // 离面试只剩 76 分钟，正式开启出门 Any% 速通！',
  pillBottomLeft: '地铁 40 分钟，留给我收拾的时间只剩半小时，CPU 干烧了……',
};

export const page15Data = {
  left: {
    code: '15-A',
    badge: '收拾东西',
    sfx: 'GRAB ALL!!',
    title: '别问，问就是全塞进包！',
    sub: 'iPad、耳机、四份资料一把端——主打一个高效（其实全靠乱塞）。',
    image: '/assets/v2/15A.webp',
    checklist: [
      { label: '01 实习经历', color: 'cobalt' },
      { label: '02 项目经历', color: 'yellow' },
      { label: '03 学校经历', color: 'mint' },
      { label: '04 个人评价', color: 'alert' },
    ],
  },
  right: {
    code: '15-B',
    badge: '扑倒抢救',
    hudTop: '13:24 // MIDAIR CATCH',
    title: '别飞啊！我昨晚肝到两点排的版！！',
    sub: '真·天女散花，一张都不能踩脏，aura 差点清零！',
    ctaTag: '13:24 · 先把四张纸捞回来 ↓',
    image: '/assets/v2/15B.webp',
  },
};

export interface StoryboardPlaceholder {
  filename: string;
  ratio: string;
  styleLabel: '3D PBR' | '2D 影画' | '2D 赛璐璐';
  hint: string;
  badge?: string;
}

export const preMindscapeSpread = {
  topLeft: {
    code: 'PRE-01',
    badge: '椅子顶开',
    sfx: 'SKRRT!',
    title: '椅子先不管了，顶开！',
    sub: '滚轮在地板上滑出去老远，顾不上摆正了。',
    image: '/assets/v2/PRE01.webp',
    placeholder: {
      filename: 'shot-pre-01-chair-kick-3d.jpg',
      ratio: '16:9',
      styleLabel: '3D PBR' as const,
      hint: '16:9 低角近景：深胡桃木书桌旁工学椅被猛地顶开向后滑动，地面带微小动势模糊，正午斜光。',
      badge: '新增分镜',
    },
  },
  topRight: {
    code: 'PRE-02',
    badge: '门后挂钩',
    sfx: 'SWAY—',
    title: '门后那个帆布包，扯下来！',
    sub: '还好昨晚顺手挂在门后了，省得满屋翻。',
    image: '/assets/v2/PRE02.webp',
    placeholder: {
      filename: 'shot-pre-02-door-tote-3d.jpg',
      ratio: '16:9',
      styleLabel: '3D PBR' as const,
      hint: '16:9 近景：戴黑绳手环的左手猛地抓向木门挂钩上的黑白漫画印花米白帆布包。',
      badge: '新增分镜',
    },
  },
  main: {
    code: 'PRE-03',
    badge: '全身冲刺',
    sfx: 'DASH!!',
    title: 'Time to lock in！一秒钟都耗不起',
    sub: '脑子已经切到面试频道了，腿先跑起来再说！',
    image: '/assets/v2/PRE03.webp',
    placeholder: {
      filename: 'shot-pre-mindscape-fullbody-3d.jpg',
      ratio: '16:9',
      styleLabel: '3D PBR' as const,
      hint: '16:9 全身构图：冷灰蓝黑胶卧室正午窗光，主角从书桌弹射起身冲向左侧木门抓挂钩上的 JOJO 帆布包，无文字。',
      badge: 'P0 必生',
    },
  },
};

export interface MicroInsetSpec {
  code: string;
  badge: string;
  sfx?: string;
  title: string;
  sub: string;
  image: string;
  placeholder: StoryboardPlaceholder;
  backNote: {
    kicker: string;
    heading: string;
    detail: string;
    tech: string[];
    recruiterTarget?: string;
    recruiterLabel?: string;
  };
}

export const p13MicroInset: MicroInsetSpec = {
  code: '13-D',
  badge: '屏亮特写',
  title: '13:14 · 3 MISSED',
  sub: '又震了，连震三遍了……',
  image: '/assets/v2/13D.webp',
  placeholder: {
    filename: 'shot-13d-screen-glint-2d.jpg',
    ratio: '4:3',
    styleLabel: '2D 赛璐璐' as const,
    hint: '4:3 微距小格：纯白微蓝发光手机屏边缘泛出震动波纹线与光晕，无文字。',
    badge: '画中画小格',
  },
  backNote: {
    kicker: 'BEHIND THE SCENE',
    heading: 'Hero 单图变形入框与视觉锚点',
    detail: '用 14 顶点 CSS polygon 与 SVG S 形曲线同步插值，让首屏自然收进中央梯形，避免切换割裂感。',
    tech: ['GSAP Scrub', '14-Pt Morph', 'SVG Spine'],
    recruiterTarget: 'projects',
    recruiterLabel: '查看核心项目 ↗',
  },
};

export const p14MicroInset: MicroInsetSpec = {
  code: '14-D',
  badge: '镜片骤亮',
  title: 'PUPIL SNAP',
  sub: '等等，这串数字不对劲！',
  image: '/assets/v2/14D.webp',
  placeholder: {
    filename: 'shot-14d-glasses-flash-2d.jpg',
    ratio: '4:3',
    styleLabel: '2D 赛璐璐' as const,
    hint: '4:3 眼部窄特写：银框眼镜片斜拉一道高光反光，眉眼骤然睁大，黑白网点+局部钴蓝。',
    badge: '画中画小格',
  },
  backNote: {
    kicker: 'BEHIND THE SCENE',
    heading: '闪电折线裂口 × 60fps 压暗层',
    detail: '用 objectBoundingBox 归一化闪电路径确保任意分辨率零错位，同时用轻量暗角层替代实时 blur 保持高帧率。',
    tech: ['Zigzag Clip', '60fps Scrim', 'Comic Cut-In'],
    recruiterTarget: 'skills',
    recruiterLabel: '查看技术栈 ↗',
  },
};

export const beatsMicroInset: MicroInsetSpec = {
  code: 'BEAT-04',
  badge: '视线锁桌',
  title: '13:16 · 74 MIN',
  sub: '档案、iPad、耳机——都在桌上了',
  image: '/assets/v2/BEAT04.webp',
  placeholder: {
    filename: 'shot-beat-04-eye-lock-2d.jpg',
    ratio: '1:1',
    styleLabel: '2D 赛璐璐' as const,
    hint: '1:1 拍立得小格：银框镜片倒映出桌面色标文件与 iPad 轮廓，清爽漫画线条。',
    badge: '画中画小格',
  },
  backNote: {
    kicker: 'BEHIND THE SCENE',
    heading: '跨组件道具遮挡引导视线',
    detail: '让贴纸 iPad 直接跨出分镜底边压向下一屏桌面，把两段独立交互粘成同一间卧室的连续空间。',
    tech: ['Pop-Out Layer', '2.5D Gaze', 'Spatial Link'],
    recruiterTarget: 'edu',
    recruiterLabel: '查看教育背景 ↗',
  },
};

export const rushMicroInset: MicroInsetSpec = {
  code: 'RUSH-04',
  badge: '绊脚瞬间',
  sfx: 'SNAG!',
  title: '鞋带勾住了另一只鞋！',
  sub: '惨了，这下稳不住了——！',
  image: '/assets/v2/RUSH04.webp',
  placeholder: {
    filename: 'shot-rush-04-shoelace-trip-2d.jpg',
    ratio: '4:3',
    styleLabel: '2D 赛璐璐' as const,
    hint: '4:3 脚部漫画特写：黑色运动鞋松开的鞋带绊住另一只脚踝，带速度线与网点冲击。',
    badge: '画中画小格',
  },
  backNote: {
    kicker: 'BEHIND THE SCENE',
    heading: '落叶式跨格飞纸串联动态',
    detail: '借鉴经典黑白漫画落叶跨格手法，4 张透明纸随滚动掠过闪电裂口，将拿包、穿鞋、摔倒连成一气呵成的动势。',
    tech: ['Cross-Panel Motion', 'Scroll Scrub', 'Comedy Beat'],
    recruiterTarget: 'intern',
    recruiterLabel: '查看实习经历 ↗',
  },
};

export const p15MicroInset: MicroInsetSpec = {
  code: '15-C',
  badge: '纸张腾空',
  title: '4 SHEETS IN AIR',
  sub: '全飞起来了！一张别落地上！',
  image: '/assets/v2/15C.webp',
  placeholder: {
    filename: 'shot-15c-papers-midair-2d.jpg',
    ratio: '4:3',
    styleLabel: '2D 赛璐璐' as const,
    hint: '4:3 仰拍特写：四张带钴蓝/红/黄/绿角标的无字白纸在正午逆光中翻飞，带轻网点。',
    badge: '画中画小格',
  },
  backNote: {
    kicker: 'BEHIND THE SCENE',
    heading: '3D 潮玩质感 × 2D 网点双轨',
    detail: '左侧用网点质感与错层道具堆叠临场混乱感，右侧以倾斜广角定格扑倒抢救文件的瞬间张力。',
    tech: ['3D × 2D Blend', 'Depth Parallax', 'S-Curve Gutter'],
    recruiterTarget: 'projects',
    recruiterLabel: '查看代表作品 ↗',
  },
};

export const exitMicroInsets: { knob: MicroInsetSpec; emptyRoom: MicroInsetSpec } = {
  knob: {
    code: 'END-A',
    badge: '握紧门把',
    title: '14:28 · READY',
    sub: '手搭上门把，深吸一口气',
    image: '/assets/v2/ENDA.webp',
    placeholder: {
      filename: 'shot-exit-hand-knob-3d.jpg',
      ratio: '4:3',
      styleLabel: '3D PBR' as const,
      hint: '4:3 手部特写：戴黑绳手环的右手稳稳握住金属门把手准备推开，门缝透出暖光。',
      badge: '拍立得小格',
    },
    backNote: {
      kicker: 'BEHIND THE SCENE',
      heading: '双模式互通：叙事 × 效率兼得',
      detail: '访客可完整玩完屋内漫画，也可通过拾取胶囊或画中画背面一键直达 RECRUITER 极速视图。',
      tech: ['Dual Mode', 'Campus & Craft', 'A11y Focus'],
      recruiterTarget: 'campus',
      recruiterLabel: '查看学校经历 ↗',
    },
  },
  emptyRoom: {
    code: 'END-B',
    badge: '空房间',
    title: 'LOOP // EMPTY ROOM',
    sub: '人已经出门了，房间重新安静下来',
    image: '/assets/v2/ENDB.webp',
    placeholder: {
      filename: 'hero-end-room.webp',
      ratio: '16:9',
      styleLabel: '3D PBR' as const,
      hint: '16:9 与 Hero 同机位空房间：主角已出门，椅子微歪，桌面收空，挂钩上的包已拿走，午后斜光静静落下。',
      badge: '闭环彩蛋',
    },
    backNote: {
      kicker: 'BEHIND THE SCENE',
      heading: '同机位空房间 · 首尾闭环',
      detail: '从正午趴睡满桌杂物到人已出门的静谧空桌，时间用完了，但人赶上了。',
      tech: ['Visual Loop', 'Storytelling', 'Self Review'],
      recruiterTarget: 'about',
      recruiterLabel: '查看个人评价 ↗',
    },
  },
};

export interface ToyboxStickerItem {
  id: string;
  kind: 'prop' | 'badge';
  label: string;
  src?: string;
  text?: string;
  tone?: 'lime' | 'cobalt' | 'alert' | 'ink';
}

export const toyboxCatalog: ToyboxStickerItem[] = [
  { id: 'st-hp', kind: 'prop', label: '15¢ 耳机', src: '/assets/prop-headphones-15c.webp' },
  { id: 'st-tote', kind: 'prop', label: 'JOJO 帆布包', src: '/assets/prop-tote-jojo.webp' },
  { id: 'st-ipad', kind: 'prop', label: '贴纸 iPad', src: '/assets/prop-ipad-stickers.webp' },
  { id: 'st-badge', kind: 'prop', label: 'MBAC 工牌', src: '/assets/prop-badge-mbac.webp' },
  { id: 'st-p1', kind: 'prop', label: '蓝标文件', src: '/assets/prop-paper-sheet-1.webp' },
  { id: 'st-p2', kind: 'prop', label: '红标文件', src: '/assets/prop-paper-sheet-2.webp' },
  { id: 'st-p3', kind: 'prop', label: '黄标文件', src: '/assets/prop-paper-sheet-3.webp' },
  { id: 'st-p4', kind: 'prop', label: '绿标文件', src: '/assets/prop-paper-sheet-4.webp' },
  { id: 'sfx-wake', kind: 'badge', label: '13:14!!', text: '13:14!!', tone: 'alert' },
  { id: 'sfx-batt', kind: 'badge', label: '4% BATT', text: '4% BATT ⚡', tone: 'lime' },
  { id: 'sfx-sleepy', kind: 'badge', label: 'SLEEPY', text: 'Zzz… SLEEPY', tone: 'cobalt' },
  { id: 'sfx-boom', kind: 'badge', label: 'CRASH!!', text: 'CRASH!!', tone: 'alert' },
  { id: 'sfx-snap', kind: 'badge', label: 'SNAP!', text: 'SNAP ★', tone: 'lime' },
  { id: 'sfx-hire', kind: 'badge', label: '14:30 GO', text: '14:30 GO →', tone: 'ink' },
];

export const xraySectionNotes: Record<string, { tag: string; thought: string }> = {
  p13: { tag: '2D X-RAY // 13:14', thought: '「再睡五分钟真的不会迟到……吧？」（实际已震第 3 遍）' },
  p14: { tag: '2D X-RAY // WAKE UP', thought: '「13:14 减去 14:30 等于——完蛋！通勤就要四十分钟！！」' },
  'pre-ms': { tag: '2D X-RAY // DASH', thought: '「椅子先不管了！帆布包挂钩别卡住啊！！」' },
  mindscape: { tag: '2D X-RAY // MINDSCAPE', thought: '「影画记忆显影中：交互 × 前端双修创作者，细节控。」' },
  beats: { tag: '2D X-RAY // FOCUS', thought: '「眼镜推正！大脑进入 120% 极速推进模式。」' },
  desk: { tag: '2D X-RAY // DESK', thought: '「学历档案 + 贴纸 iPad + 15¢ 耳机——全部是我的实战装备。」' },
  rush: { tag: '2D X-RAY // RUSH', thought: '「左脚鞋带！我就知道出门前应该系一下鞋带的——！」' },
  p15: { tag: '2D X-RAY // MIDAIR', thought: '「满屋子飞舞的履历纸——每一张都不能落下！」' },
  exit: { tag: '2D X-RAY // FINALE', thought: '「四份履历都在包里。推开门，14:30 面试我来了。」' },
  bridge: { tag: '2D X-RAY // INTERMISSION', thought: '「从漫画切回呼吸留白：黄蓝双线在这里归中，带你走进完整的简历档案。」' },
  evolution: { tag: '2D X-RAY // NEXT CHAPTER', thought: '「黄蓝双线并未截断——门外通勤、面试现场与未来实验都在继续生长。」' },
};

export const page16Finisher = {
  code: 'MINDSCAPE CINEMA // 记忆影画 01–04',
  image: '/assets/v2/MINDSCAPE.webp',
  targetPlaceholder: {
    filename: 'shot-mindscape-intro-2d.jpg',
    ratio: '16:9',
    styleLabel: '2D 影画' as const,
    hint: '16:9 绝区零影画 2D 插画特写：黑白锐利线稿+网点阴影+局部高饱和钴蓝/涂鸦黄/警报红显影，左右留白便于叠卡。',
    badge: 'P0 替换当前临时图',
  },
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
    tags: ['Editorial', 'Tactile UI', 'High Contrast'],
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
    badge: '推正眼镜',
    sfx: 'CLICK',
    title: '眼镜一推，正式 Lock In',
    sub: '呼——别慌，优势在我，情绪稳定（装的）。',
    tone: 'cobalt' as const,
    image: '/assets/v2/BEAT01.webp',
    placeholder: {
      filename: 'shot-beat-01-adjust-glasses-3d.jpg',
      ratio: '16:9',
      styleLabel: '3D PBR' as const,
      hint: '16:9 面部近景：右手食指将银色细框眼镜推回鼻梁正位，镜片拉出正午窗光反光。',
      badge: 'P1',
    },
  },
  {
    code: 'BEAT 02',
    badge: '二次确认',
    sfx: 'GLARE!',
    title: '再看一眼，求求是我在做梦',
    sub: '13:14，14:30 面试。行，no cap，真就剩 76 分钟。',
    tone: 'alert' as const,
    image: '/assets/v2/BEAT02.webp',
    placeholder: {
      filename: 'shot-beat-02-recheck-phone-3d.jpg',
      ratio: '16:9',
      styleLabel: '3D PBR' as const,
      hint: '16:9 过肩微侧：双手拿起桌上黑色手机确认，纯白微蓝屏幕光映亮鼻梁与眼镜片（屏幕无字）。',
      badge: 'P1',
    },
  },
  {
    code: 'BEAT 03',
    badge: '锁定书桌',
    sfx: 'WHOOSH!',
    title: '装备都在桌上吧？速速清点！',
    sub: '成绩单、iPad、耳机……还好没乱扔，这波不亏。',
    tone: 'yellow' as const,
    image: '/assets/v2/BEAT03.webp',
    placeholder: {
      filename: 'shot-beat-03-turn-to-desk-3d.jpg',
      ratio: '16:9',
      styleLabel: '3D PBR' as const,
      hint: '16:9 中景：主角猛地转头望向深胡桃木书桌（桌上散落四色无字文件、贴纸 iPad、15¢ 耳机）。',
      badge: 'P1',
    },
  },
];

export const deskExploreData = {
  narrativeTop: '按住右边「HOLD & MOVE」帮我清点一下桌面——左边是学历档案，右边是我常用的 iPad 和耳机。',
  bgImage: '/assets/v2/DESK.webp',
  bgPlaceholder: {
    filename: 'shot-desk-first-person-bg.jpg',
    ratio: '16:9',
    styleLabel: '3D PBR' as const,
    hint: '16:9 正俯视第一人称桌面：深胡桃木书桌，左放蓝色角标学历档案，右放贴纸 iPad 与 15¢ 耳机，中下留白给手掌交互。',
    badge: 'P1 桌面底图',
  },
  zones: [
    {
      id: 'edu',
      recruiterTarget: 'edu',
      recruiterLabel: '直达 RECRUITER · 教育背景 ↗',
      badge: 'ZONE 01 // EDUCATION',
      title: '教育背景 · 学历与研究方向',
      accent: 'cobalt' as const,
      x: 24,
      y: 44,
      propImage: '/assets/prop-paper-sheet-1.webp',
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
      recruiterTarget: 'skills',
      recruiterLabel: '直达 RECRUITER · 核心技能 ↗',
      badge: 'ZONE 02 // SKILL STACK',
      title: '技能特长 · 设计与工程双修',
      accent: 'yellow' as const,
      x: 72,
      y: 48,
      propImage: '/assets/prop-ipad-stickers.webp',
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
      badge: '装包',
      sfx: 'SWEEP!',
      title: '桌面一扫而空，全塞进帆布包',
      sub: 'iPad 塞进去、耳机挂好、四份纸质资料也齐了——走！',
      image: '/assets/v2/RUSH01.webp',
      placeholder: undefined,
    },
    {
      code: 'RUSH 02',
      badge: '穿鞋',
      sfx: 'STOMP!',
      title: '单脚踩进鞋里，顺手摸门把',
      sub: '鞋带好像有点松？算了来不及弯腰系了，先冲出门再说！',
      image: '/assets/v2/RUSH02.webp',
      placeholder: {
        filename: 'shot-rush-02-shoes-3d.jpg',
        ratio: '16:9',
        styleLabel: '3D PBR' as const,
        hint: '16:9 玄关中景：主角肩挎鼓囊囊的 JOJO 帆布包，手扶门框单脚踩进黑鞋、另一脚踮起准备冲出门，门缝透进正午暖光。',
        badge: 'P0 必生',
      },
    },
    {
      code: 'RUSH 03',
      badge: '绊倒',
      sfx: 'CRASH!!',
      title: '……这鞋带纯纯在演我！！',
      sub: '左脚一勾直接平地摔，包里四份资料全给我甩飞——人麻了！',
      image: '/assets/shot-03-trip-fall-3d.webp',
      placeholder: undefined,
    },
  ],
};

export const pickupBgImage = '/assets/v2/PICKUP.webp';

export const pickupBgPlaceholder = {
  filename: 'shot-pickup-4papers-3d.jpg',
  ratio: '16:9',
  styleLabel: '3D PBR' as const,
  hint: '16:9 正俯视木地板与浅灰地毯特写：恰好散落 4 份互不重叠的四色角标无字 A4 文件，角落露 JOJO 帆布包边缘与伸出的手。',
  badge: 'P0 必生',
};

export const pickupItems = [
  {
    id: 'doc-intern',
    actLabel: '01 实习经历',
    title: '真实项目踩坑与迭代复盘',
    x: 20,
    y: 66,
    rotate: -9,
    tone: 'mist' as const,
    recruiterTarget: 'intern',
  },
  {
    id: 'doc-projects',
    actLabel: '02 项目经历',
    title: '代表作交互设计与工程实现',
    x: 46,
    y: 74,
    rotate: 6,
    tone: 'butter' as const,
    recruiterTarget: 'projects',
  },
  {
    id: 'doc-campus',
    actLabel: '03 学校经历',
    title: '校园竞赛、社团与团队协作',
    x: 74,
    y: 68,
    rotate: -4,
    tone: 'mint' as const,
    recruiterTarget: 'campus',
  },
  {
    id: 'doc-about',
    actLabel: '04 个人评价',
    title: '核心特质与创作自评总结',
    x: 26,
    y: 26,
    rotate: 8,
    tone: 'lilac' as const,
    recruiterTarget: 'about',
  },
];

export const exitEndData = {
  standUp: {
    code: 'FINAL 01',
    badge: '拾齐起身',
    sfx: 'ZIP!',
    title: 'We are SO back！包拎稳了',
    sub: '实习、项目、校园、自评——四份全齐，刚刚那跤就当无事发生。',
    image: '/assets/v2/FINAL01.webp',
    placeholder: {
      filename: 'shot-exit-standup-3d.jpg',
      ratio: '16:9',
      styleLabel: '3D PBR' as const,
      hint: '16:9 玄关中景：主角拍拍黑阔腿裤站起身，左手拎紧装满四色文件的 JOJO 帆布包，右手搭门把手神情坚定。',
      badge: 'P1',
    },
  },
  walkOut: {
    code: 'FINAL 02 // DOOR OPEN',
    badge: '推门出门',
    sfx: 'CLICK —',
    title: '门推开了，外头太阳正好',
    sub: '14:30 的面试，let’s cook！',
    image: '/assets/v2/FINAL02.webp',
    placeholder: {
      filename: 'shot-exit-door-end-3d.jpg',
      ratio: '16:9',
      styleLabel: '3D PBR' as const,
      hint: '16:9 门框逆光背影中景：敞开木门外是温暖正午走廊日光，主角背影拎 JOJO 帆布包跨出门槛，肩头带金色轮廓光。',
      badge: 'P1',
    },
  },
};

export const recruiterBridgeData = {
  stageLabel: '推门进入简历',
  kicker: 'EPILOGUE // LET’S COOK',
  timeStamp: '14:30 READY',
  title: '门外的路先交给我速通',
  titleAccent: '这里直接看我的简历',
  lead: '刚才天女散花的四份资料已经全捞回来了。点下面，30 秒看完我的能力、项目和经历。',
  primaryCta: {
    label: '进入 RECRUITER 简历模式',
    target: 'top',
  },
  quickLinks: [
    { label: '直达 3D 能力魔方', target: 'strengths-intro', kind: 'recruiter' as const },
    { label: '独立简历全页', href: '/recruiter/', kind: 'link' as const },
    { label: '回到首屏重看', href: '#top', kind: 'anchor' as const },
  ],
  continueCue: 'TO BE CONTINUED · 14:30 INTERVIEW',
};

export type EvolutionTrack = 'yellow' | 'blue' | 'dual';
export type EvolutionStatus = 'live' | 'slot' | 'open';

export interface EvolutionNode {
  id: string;
  code: string;
  track: EvolutionTrack;
  trackLabel: string;
  status: EvolutionStatus;
  statusLabel: string;
  timeMark: string;
  title: string;
  summary: string;
  placeholderNote: string;
  tags: string[];
  action?: {
    label: string;
    recruiterTarget?: string;
    href?: string;
  };
}

export const storyEvolutionData = {
  stageLabel: 'EVOLUTION · 黄蓝双线门外发展页（可持续生长）',
  kicker: 'YELLOW × BLUE // CONTINUATION CANVAS',
  heading: '门外续篇 · 黄蓝线发展页',
  subheading:
    '黄线承载故事分镜续写，蓝线承载作品与交互演进。当前为可扩展骨架——未来新增任意章节或实验页，只需在此追加节点或顺着底部 50% 中轴接口续接。',
  tracks: [
    { id: 'all', label: '全部路线 ALL', dot: 'dual' as const },
    { id: 'yellow', label: '黄线 · 故事续写', dot: 'yellow' as const },
    { id: 'blue', label: '蓝线 · 作品与简历', dot: 'blue' as const },
  ],
  nodes: [
    {
      id: 'ext-01-commute',
      code: 'EXT 01',
      track: 'yellow',
      trackLabel: 'YELLOW LINE · 故事续写线',
      status: 'slot',
      statusLabel: 'OPEN SLOT · 待续写',
      timeMark: '13:25 — 14:10',
      title: '门外通勤与街景篇',
      summary: '承接推门之后的第一段户外动势：走廊、楼梯、地铁换乘或正午街景分镜预留位，保持与屋内一致的 3D×2D 混剪语言。',
      placeholderNote: '[ 预留分镜槽 ] 可直接挂载新的 .comic-sheet 满屏曲线页或 1–3 秒循环短片',
      tags: ['户外叙事位', '3D PBR × 2D', '可挂载新分镜'],
    },
    {
      id: 'ext-02-recruiter-live',
      code: 'EXT 02',
      track: 'blue',
      trackLabel: 'BLUE LINE · 作品与简历线',
      status: 'live',
      statusLabel: 'LIVE · 已贯通',
      timeMark: 'MODE 02',
      title: 'RECRUITER 目录与 3D 能力魔方',
      summary: '与故事站同源的黄蓝双线已延伸至简历模式：6 格斜切漫画目录 + 破框 S 曲线直插 Three.js 27 块潮玩魔方。',
      placeholderNote: '实时可用模块 · 支持浮层秒开或独立 /recruiter/ 路由浏览',
      tags: ['6 格漫画目录', '3D 魔方引入', '同源黄蓝双线'],
      action: {
        label: '立即展开 RECRUITER 视图',
        recruiterTarget: 'top',
      },
    },
    {
      id: 'ext-03-interview-room',
      code: 'EXT 03',
      track: 'yellow',
      trackLabel: 'YELLOW LINE · 故事续写线',
      status: 'slot',
      statusLabel: 'OPEN SLOT · 待续写',
      timeMark: '14:30',
      title: '14:30 面试现场终章',
      summary: '全站剧情时钟的最终落点：准点推开会议室门、摊开 4 份色标纸质档案与现场演示自制网站的高光回扣预留位。',
      placeholderNote: '[ 预留终章槽 ] 呼应开篇 14:30 INTERVIEW 与 4 份拾取资料闭环',
      tags: ['主线时钟终章', '资料回扣', '待填实景素材'],
    },
    {
      id: 'ext-04-sandbox-next',
      code: 'EXT 04',
      track: 'blue',
      trackLabel: 'BLUE LINE · 作品与简历线',
      status: 'open',
      statusLabel: 'EXTENSIBLE · 开放接口',
      timeMark: 'NEXT +',
      title: '后续作品案例与交互实验室',
      summary: '为新项目、动效实验、个人短文或交互小玩具预留的生长支点；在 comicProto.ts 的 storyEvolutionData.nodes 中追加一项即可沿双线自动展开。',
      placeholderNote: '扩展方式：追加数据节点 / 或在底部 X=720 中轴接口直接续接新 <section>',
      tags: ['数据驱动扩展', '开放中轴接口', '持续更新'],
      action: {
        label: '前往 3D 能力魔方预览',
        recruiterTarget: 'strengths-intro',
      },
    },
  ] as EvolutionNode[],
  socket: {
    code: 'SPINE SOCKET // X:720 · 50% CENTER',
    title: 'TO BE CONTINUED',
    note: '黄蓝双线接口已在中轴待命——后续任意新章节可直接承接此处向下生长。',
  },
};
