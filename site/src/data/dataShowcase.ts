// Stage 02（数据魔方 · FACE 03 DAT）可交互数据分析展板占位数据
// 后续替换真实调研/数分案例时，直接修改本文件即可同步更新图表、矩阵与结论

export type DataToolId = 'survey' | 'sql' | 'spss' | 'pbi';

export interface DataToolTab {
  id: DataToolId;
  step: string;
  name: string;
  role: string;
}

export const dataCaseMeta = {
  code: 'CASE SPEC · 02 / PLACEHOLDER',
  title: '内容触点与留存转化归因分析',
  subtitle: '以「问卷采集 → SQL 清洗 → SPSS 显著性检验 → Power BI 决策拆解」演示完整数据闭环（当前为占位案例数据）',
};

export const dataToolTabs: DataToolTab[] = [
  { id: 'survey', step: '01', name: '问卷星', role: '采集与信效度' },
  { id: 'sql', step: '02', name: 'SQL', role: '清洗与聚合' },
  { id: 'spss', step: '03', name: 'SPSS', role: '显著性检验' },
  { id: 'pbi', step: '04', name: 'Power BI', role: '切片与结论' },
];

// 01 · 问卷星：样本漏斗与信效度检验
export const surveyData = {
  funnel: [
    { label: '定向投放触达', count: 1280, pct: 100, note: '多渠道分层抽样' },
    { label: '实际回收问卷', count: 946, pct: 73.9, note: '回收率达标' },
    { label: '清洗后有效样本', count: 864, pct: 67.5, note: '剔除 <45s 异常作答 82 份' },
  ],
  metrics: [
    { label: "Cronbach's α", value: '0.892', status: '信度优良 > 0.8' },
    { label: 'KMO 抽样适度', value: '0.847', status: '适合因子分析' },
    { label: 'Bartlett 球形检验', value: 'p < 0.001', status: '显著通过' },
  ],
  takeaway: '先建立反向测谎题与作答时长阈值，把 8.7% 噪声样本前置剔除，保证后续建模底座干净。',
};

// 02 · SQL：清洗 + 窗口去重 + 渠道转化聚合
export const sqlData = {
  queryLines: [
    'WITH clean_survey AS (',
    '  SELECT user_id, channel, first_view_sec, converted,',
    '         ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY submit_at DESC) AS rn',
    '  FROM raw_survey_logs WHERE duration_sec >= 45 AND is_trap_pass = 1',
    ')',
    'SELECT channel, COUNT(*) AS n_valid,',
    '       ROUND(AVG(converted) * 100, 1) AS cvr_pct',
    'FROM clean_survey WHERE rn = 1',
    'GROUP BY channel ORDER BY cvr_pct DESC;',
  ],
  rawRows: [
    { id: '#9041', channel: '小红书', dur: '112s', flag: 'VALID', status: 'raw' },
    { id: '#9042', channel: 'NULL', dur: '19s', flag: 'DROP · <45s', status: 'drop' },
    { id: '#9041', channel: '小红书', dur: '84s', flag: 'DUP · rn=2', status: 'drop' },
    { id: '#9043', channel: '公众号', dur: '148s', flag: 'VALID', status: 'raw' },
    { id: '#9044', channel: '社群裂变', dur: '96s', flag: 'VALID', status: 'raw' },
  ],
  cleanRows: [
    { channel: '小红书种草', nValid: '342', avgStay: '118s', cvr: '34.8%', lift: '+12.4%' },
    { channel: '公众号深度文', nValid: '296', avgStay: '164s', cvr: '28.7%', lift: '+6.3%' },
    { channel: '校园社群转发', nValid: '226', avgStay: '79s', cvr: '19.5%', lift: '-2.9%' },
  ],
  meta: '14ms · 864 valid rows · 0 duplicates',
};

// 03 · SPSS：相关性热力矩阵（4×4）
export const spssData = {
  vars: ['首屏视觉', '加载流畅', '叙事共鸣', '转化意愿'],
  // 对称矩阵 r 值与 p 值解读
  matrix: [
    [1.0, 0.41, 0.68, 0.74],
    [0.41, 1.0, 0.36, 0.58],
    [0.68, 0.36, 1.0, 0.79],
    [0.74, 0.58, 0.79, 1.0],
  ],
  insights: {
    '0-3': '首屏视觉记忆 × 转化意愿：r = 0.742 (p < 0.001***) —— 前 3 秒视觉清晰度显著拉高点击转化。',
    '2-3': '叙事共鸣 × 转化意愿：r = 0.791 (p < 0.001***) —— 最强正向因子，故事化表达显著降低跳失。',
    '1-3': '加载流畅 × 转化意愿：r = 0.580 (p < 0.01**) —— 首屏响应超过 2s 后转化出现断崖衰减。',
    '0-2': '首屏视觉 × 叙事共鸣：r = 0.684 (p < 0.001***) —— 视觉风格统一性直接强化阅读沉浸感。',
    '0-1': '首屏视觉 × 加载流畅：r = 0.412 (p < 0.05*) —— 需平衡动效体量与首屏加载速度。',
    '1-2': '加载流畅 × 叙事共鸣：r = 0.360 (p < 0.05*) —— 动效卡顿会打断叙事心流。',
  } as Record<string, string>,
  defaultInsight: '点击或悬停任意相关系数格，查看变量间的皮尔逊 r 值、显著性水平与业务归因。',
};

// 04 · Power BI：维度切片器联动极简 SVG 趋势图
export interface PbiSlice {
  id: string;
  label: string;
  headlineMetric: string;
  delta: string;
  subMetric: string;
  bars: number[]; // W1-W6 转化率 (0-100)
  trend: number[]; // W1-W6 7日留存 (0-100)
  conclusion: string;
}

export const pbiData = {
  weeks: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'],
  slices: [
    {
      id: 'all',
      label: '全量样本',
      headlineMetric: '28.6%',
      delta: '+18.4%',
      subMetric: '7日留存 46.2%',
      bars: [34, 42, 48, 61, 72, 84],
      trend: [38, 44, 52, 58, 69, 78],
      conclusion: '第 3 周上线「分镜首屏 + 互动目录」后，全渠道转化率连续 3 周爬升并企稳。',
    },
    {
      id: 'xhs',
      label: '小红书渠道',
      headlineMetric: '34.8%',
      delta: '+24.1%',
      subMetric: '7日留存 51.8%',
      bars: [40, 52, 58, 74, 86, 94],
      trend: [42, 50, 61, 70, 80, 88],
      conclusion: '小红书访客对封面视觉反差最敏感，缩短首屏文字后点击率跃升至全渠道第一。',
    },
    {
      id: 'wx',
      label: '公众号渠道',
      headlineMetric: '28.7%',
      delta: '+14.6%',
      subMetric: '平均停留 164s',
      bars: [30, 36, 44, 54, 62, 74],
      trend: [46, 51, 56, 65, 73, 82],
      conclusion: '公众号读者偏好完整方法论复盘，增加「数据过程拆解」后深读留存提升最明显。',
    },
  ] satisfies PbiSlice[],
};

// 方案 B 紧凑过渡台：「混沌原始数据 → 黄蓝双线过滤 → 秩序洞察」
export const chaosBridgeData = {
  kicker: 'CHAOS → ORDER / 拖动黄蓝分隔线体验数据降噪',
  rawFragments: [
    { text: '“页面好看但找不到重点”', x: 8, y: 18, rot: -4 },
    { text: 'ERR_NULL · duration=12s', x: 48, y: 14, rot: 2 },
    { text: 'click_btn_02 × 419', x: 14, y: 46, rot: 3 },
    { text: '重复提交 uid_9041', x: 54, y: 42, rot: -3 },
    { text: 'bounce_rate: 61.4%?', x: 10, y: 74, rot: -2 },
    { text: '“想直接看真实项目结果”', x: 46, y: 72, rot: 4 },
  ],
  orderedInsights: [
    { rank: '01', label: '首屏 3 秒视觉锚点', impact: '+24.1% 转化', pct: 88 },
    { rank: '02', label: '互动叙事替代静态长图', impact: '2.1× 停留时长', pct: 76 },
    { rank: '03', label: '前置过滤 8.7% 脏样本', impact: 'α = 0.892 置信', pct: 64 },
  ],
};
