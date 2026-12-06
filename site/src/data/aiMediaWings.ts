// Stage 03 · 深墨双翼（AI 与智能体 / 新媒体与运营）占位数据
// 默认停在中心枢纽，不点击左右白色按钮则向下滚动直接跳过进入 Stage 04 闭环

export const stage3HubData = {
  aiCard: {
    code: 'FACE 05 / AI',
    title: 'AI 与智能体',
    tools: ['Gemini', 'ChatGPT', '即梦'],
    summary: '多模型工作流编排、Prompt 结构化工程与多模态视觉生成实战。',
    btnLabel: '向左展开 AI 翼',
  },
  mediaCard: {
    code: 'FACE 06 / MED',
    title: '新媒体与运营',
    tools: ['秀米', '公众号', '小红书', '抖音'],
    summary: '爆款图文排版、跨平台内容矩阵分发与数据驱动的内容增长复盘。',
    btnLabel: '向右展开新媒体翼',
  },
};

// 第 14 页版式：左侧展开 AI 翼（大竖卡 + 上下叠卡 + 后续横向延展）
export const aiWingData = {
  kicker: 'LEFT WING · AI & AGENT WORKFLOWS',
  title: 'AI 与智能体 · 横向案例展板',
  tallFeature: {
    index: '01',
    tag: 'AGENT ARCHITECTURE',
    title: '多智能体协作与自动化工作流',
    metric: '3× 交付提速',
    body: '围绕校园智能体竞赛与 AIRP OS 实战，把「需求拆解 → 知识库检索 → 结构化输出 → 质检回环」封装为可复用的 Agent 节点，显著缩短从调研到原型落地的时间。',
    chips: ['角色分工 Prompt', '工具调用编排', '上下文防幻觉校验'],
  },
  topStack: {
    index: '02',
    tag: 'PROMPT ENGINEERING',
    title: '结构化提示词模板库',
    body: '沉淀面向文案改写、分镜脚本与代码生成的标准化 Prompt 框架，保证不同模型输出风格稳定可控。',
  },
  botStack: {
    index: '03',
    tag: 'MULTIMODAL AIGC',
    title: '即梦 × 视觉资产批量生成管线',
    body: '结合角色三视图与场景锚点图，控制光影、构图与人物一致性，支撑整站漫画分镜与桌面道具的高效产出。',
    chips: ['角色一致性锁定', '图生图锚点', '风格词典'],
  },
  extraCards: [
    {
      index: '04',
      tag: 'AI × CODE',
      title: '自制交互网站替代传统 PPT',
      body: '用 AI 辅助工程快速搭建 Astro + GSAP + Three.js 叙事作品集，把静态汇报变成可玩可滚的网页体验。',
    },
    {
      index: '05',
      tag: 'WORKBUDDY',
      title: '日常提效智能助手实验',
      body: '围绕知识沉淀（Obsidian）与高频办公场景定制轻量化 AI 工作流，打通灵感采集到成稿交付。',
    },
  ],
};

// 第 13 页版式：右侧展开新媒体翼（上下两条横向滚动内容带）
export const mediaWingData = {
  kicker: 'RIGHT WING · NEW MEDIA & CONTENT OPS',
  title: '新媒体与运营 · 双轨内容矩阵',
  topStrip: [
    {
      index: '01',
      platform: '微信公众号 × 秀米',
      title: '深度长文视觉化排版',
      metric: '完读率 +32%',
      desc: '用杂志级留白、自定义 SVG 交互组件与模块化卡片替代堆砌样式，提升长文耐读度与转发意愿。',
    },
    {
      index: '02',
      platform: '小红书',
      title: '高点击封面与首图矩阵',
      metric: 'CTR 14.8%',
      desc: '提炼强反差大字标题 + 情绪切片配图公式，围绕干货测评与视觉种草持续测试爆款首图结构。',
    },
    {
      index: '03',
      platform: '抖音短视频',
      title: '前 3 秒钩子与分镜节奏',
      metric: '5s 留存 68%',
      desc: '把平面分镜思维迁移到短视频脚本，紧扣视觉反转与信息密度节奏拉升完播与互动。',
    },
    {
      index: '04',
      platform: '全渠道协同',
      title: '一鱼多吃跨平台分发流',
      metric: '1 稿 → 4 端',
      desc: '同一核心选题按公众号深读、小红书卡片、抖音口播与社群金句拆解复用，放大单次创作杠杆。',
    },
  ],
  botStrip: [
    {
      index: '05',
      platform: '选题策划',
      title: '热点捕捉与痛点选题库',
      metric: '周更稳定输出',
      desc: '建立行业趋势与评论区高频提问双轨选题表，提前锁定高共鸣议题而非临时抱佛脚。',
    },
    {
      index: '06',
      platform: 'A/B 实验',
      title: '标题与封面灰度复盘',
      metric: '互动率 +41%',
      desc: '对不同情绪词、色系反差与排版结构做小流量对照，用数据验证而非凭感觉拍板。',
    },
    {
      index: '07',
      platform: '用户增长',
      title: '评论区互动与私域承接',
      metric: '复访率 38%',
      desc: '通过轻门槛资料包、互动问答与置顶引导，把公域自然流量平滑沉淀为高粘性读者群。',
    },
    {
      index: '08',
      platform: '数据闭环',
      title: '内容数据周报与策略校准',
      metric: '全链路复盘',
      desc: '联动 SQL / Power BI 分析阅读完成率、分享比与掉粉节点，反哺下一周期选题与视觉优化。',
    },
  ],
};
