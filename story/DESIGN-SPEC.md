# 全站设计规范 · Yubai Memory（DESIGN-SPEC v1 定稿）

- **状态**：🔒 五大板块全量锁定（2026-11-28）
- **适用范围**：`D:\yubai-memory\site` 全站 7 幕叙事作品集、Hero 首屏及 `RECRUITER` 模式
- **最高裁决原则**：**叙事只是手段，信息清晰展示第一位**。任何动效、贴纸或画风表现不得以牺牲可读性与招聘方扫读效率为代价。
- **双核心总控锚点（2026-11-29 明确拍板）**：
  - **画风与网站风格核心参考**：[绝区零 Zenless Zone Zero](https://zenless.hoyoverse.com/en-us/main)（整体美术气质、3D 实景 × 2D 潮玩过场漫画、实体装备感 UI 与网站视觉构成；按暖白 `#F6F3EB` + 墨炭灰 `#18181B` + 4 支街头爆色重映射）
  - **技术栈与交互核心参考**：[Santioni Spirits](https://santionispirits.com/)（全屏漫画分格占满视口的滚动叙事结构、跟随鼠标移动/响应指针的漫画框底层技术方案、动静插画/视频混合呈现）
- **专项机制对标站点**：
  - [Ponpon Mania](https://ponpon-mania.com)（选择性高饱和爆发、破框道具、极简无框顶栏、黑胶专辑进度隐喻）
  - [Michael Dolejš](https://michaeldolejs.com)（1:1 跟手贴纸触感；同时显式规避其“无 Hover 提示 / 无边界遮挡正文 / 占满底部白条”三项缺陷）
  - [Edwson](https://edwson.com)（`RECRUITER` 模式的冷静编辑感排版密度与 30 秒扫读效率）
  - [Oryzo AI](https://oryzo.ai) / [Maxime Guillon](https://maximeguillon.com)（Astro 静态架构 + 房间即世界空间映射）

---

## 板块 1 · 视觉基调、色彩系统与双画风策略

### 1.1 色彩 Tokens（CSS Variables 基准）

| 角色 | Token | 色值 | 使用纪律 |
|---|---|---|---|
| 主纸面暖白 | `--bg-canvas` | `#F6F3EB` | 全站信息区、过渡屏、`RECRUITER` 模式主底色 |
| 提亮纸卡白 | `--bg-surface` | `#FAF8F3` | 纸面卡片、模切贴纸外白边、简历卡片底色 |
| 压头奶油白 | `--ink-display-light` | `#F6F2E7` | 深色/实景 Hero 画面上的压头巨字专用色 |
| 主墨炭灰 | `--ink-primary` | `#18181B` | 纸面标题与正文主色（禁用刺眼纯黑 `#000` 大面积铺底） |
| 次级暖灰 | `--ink-secondary` | `#52525B` | 副标、时间戳、辅助说明、低存在感导航文字 |
| 极细边框线 | `--line-editorial` | `rgba(24, 24, 27, 0.14)` | 纸面卡片、分割线、简历区块 `1px` 边框 |
| 马卡龙 · 雾蓝 | `--pastel-mist` | `#DCE6F0` | 低饱和背景分块、信息标签浅底 |
| 马卡龙 · 薄荷 | `--pastel-mint` | `#DDECE6` | 成功反馈、轻量强调卡浅底 |
| 马卡龙 · 奶油黄 | `--pastel-butter` | `#F5E7D6` | 便签、提示卡片浅底 |
| 马卡龙 · 丁香 | `--pastel-lilac` | `#E9E4F2` | 辅助标签、分类块浅底 |
| 马卡龙 · 藕粉 | `--pastel-blush` | `#F4E0DF` | 轻警示、情绪过渡浅底 |
| 爆发 · 街头钴蓝 | `--burst-cobalt` | `#2349A8` / `#2255E8` | 贴纸本体、交互高光、重点徽章（取自 15¢ 耳机贴纸） |
| 爆发 · 警报红 | `--burst-alert` | `#E03A2E` / `#FF3B30` | `low-battery` 红格、`13:14` 惊醒情绪峰值 |
| 爆发 · 涂鸦黄 | `--burst-yellow` | `#FFD23F` | 街头贴纸、高饱和交互爆点 |
| 爆发 · 潮玩薄荷 | `--burst-mint` | `#16C198` | 贴纸点缀、微交互焦点高亮 |

### 1.2 用色纪律
1. **日常克制、爆发破格**：常态界面（顶栏、卡片、简历层、过渡页）严格维持暖白 + 低饱和马卡龙 + 细灰框的编辑感；**仅在模切贴纸、颜艺特写、特定交互瞬间**释放高饱和街头色，且**爆发瞬间允许高饱和色面积短暂压过主色**（借鉴 *Ponpon Mania* 的选择性上色反差）。
2. **禁止跨幕 CSS 色温滤镜系统**：不通过全局 CSS `hue-rotate` / `sepia` 强行切幕变色，保持全站美术与漫画色调统一连贯；时间推进由场景资产光影与剧情时钟承接。

### 1.3 双画风锁定
- **画风 A · 主体 3D 拟真漫画**：**通透的 IP 场景延展风格（Stylized 3D IP Scene Extension）**——保留真实房间比例、清透自然窗光与潮玩级微质感材质（以 `02-room-3d.webp` 和 `10-hero-style-ref.webp` 为视觉锚点，淘汰灰暗平板色）。
- **画风 B · 情绪 2D 漫画格 / 颜艺格**：**`ramonn90` Cute Punk × *Spider-Verse*（平行宇宙）× *Arcane*（双城之战）风格化 2.5D/2D 漫画**——手绘张力笔触、戏剧化二分阴影、半调网点（Ben-Day dots）、放射速度线与选择性高饱和爆色。

---

## 板块 2 · 字体排印系统

### 2.1 字体族与本地自托管文件（100% OFL / 开源自托管，零外部 CDN）

| 角色 | 字体名 | 本地文件路径（`site/public/` 下） | 说明 |
|---|---|---|---|
| 英文压头巨字（默认） | **`HAPC Vinyl`** | `/fonts/hapc/hapc-vinyl.woff2` | 基于 `Bricolage Grotesque` 自制 OFL 变体（60% 潮玩 × 40% 美漫，居中冒号、等宽数字、正字距防粘连） |
| 英文爆发备选 | `HAPC Punk` / `Box` | `/fonts/hapc/hapc-punk.woff2` / `hapc-box.woff2` | 仅用于极少数情绪漫画大字或海报卡片点缀 |
| 英文 UI / 副标 | **`Space Grotesk`** | `/fonts/specimen/space-grotesk-var.woff2` | 顶栏锚点、英文短句、CTA 按钮 |
| 等宽 / 徽章 / 时钟 | **`Space Mono`** | `/fonts/specimen/space-mono-400.woff2` / `700.woff2` | `13:14` 剧情时钟、`STORY \| RECRUITER`、贴纸代码标签 |
| 中文主字体（全站） | **`ChillRoundF`（寒蝉全圆体）** | `/fonts/zh/chill-round-subset.woff2` | 正文、卡片、导航中文、`RECRUITER` 模式、贴纸气泡（OFL 1.1，按需子集化） |
| 中文爆发大字（可选） | **`得意黑 Smiley Sans`** | `/fonts/zh/smiley-sans-subset.woff2` | 仅限极少数高饱和漫画爆发大字（如 `正午 13:14 惊醒`） |

### 2.2 字号标尺与排版硬规
- **Hero 压头巨字（Display · 满幅海报级）**：桌面端 `clamp(4.25rem, min(14.6cqw, 28cqh), 15.5rem)`（`HAPC Vinyl` 实测 `14:30 INTERVIEW` 横跨约 `94%` 桌面视口宽，左右保留克制呼吸边距），移动端双行 `clamp(3.75rem, 25cqw, 6.75rem)`；行高 `0.90–0.92`，字距 `+0.008em`（严禁负字距压死字母），开启 `font-variant-numeric: tabular-nums`。
- **章节主标（H2）**：`clamp(1.5rem, 3vw, 2.5rem)`，行高 `1.22`。
- **卡片 / 小节标题（H3）**：`clamp(1.125rem, 1.8vw, 1.5rem)`，行高 `1.30`。
- **正文（Body）**：**最小 `16px`（`1rem`）下限**，桌面端 `17px–18px`，行高 `1.75`。
- **导航 / 贴纸标签 / 元信息**：`12px–14px`，强制 `tabular-nums`。
- **中西文混排**：启用 `text-autospace: normal`（降级不靠手敲冗余空格破坏复制）；汉字字体维持按页/全站所需字集 `.woff2` 子集化（体积控制在 `~120 KB` 内），并声明 `font-display: swap` + 关键 Display 字体 `<link rel="preload">`。

---

## 板块 3 · 材质语言、Z-Index 夹心栈与空间网格

### 3.1 材质规范
1. **模切乙烯基贴纸（Die-cut Vinyl Stickers）**
   - 统一带 `4px–6px` 暖白实心轮廓外边（`#FAF8F3`，SVG `stroke-linejoin="round"` 或复合实心描边）。
   - 常态投影 `0 6px 14px rgba(24, 24, 27, 0.10)`；Hover 强制轻抬 `translateY(-4px) scale(1.04)` + 旋转微摆 `±3deg` + 投影拉深（修正 *Michael Dolejš* 静态无提示的缺陷），`cursor: grab`。
   - 桌面端若开启轻拖拽：强制 `user-select: none`、`touch-action: none` 与**安全区边界约束 / 松手弹性归位**，严禁覆盖人物面部、压头巨字或导航按钮。
2. **编辑感纸面容器（Editorial Paper Cards）**
   - 底色 `#FAF8F3` 或马卡龙淡底 + **`1px solid rgba(24, 24, 27, 0.14)` 细框**（不做粗黑漫画边框），圆角 `14px–16px`，环境软影 `0 4px 20px rgba(24, 24, 27, 0.05)`；小标签/主 CTA 走 `9999px` 全胶囊。
3. **破框道具机制（Depth-Breaking Bleed · 取自 *Ponpon Mania*）**
   - 纸面分镜与项目展示卡允许 1–2 件高辨识实体道具（耳机线、贴纸、拍立得、速度线角标）物理探出容器外缘 `12px–28px`，打破刻板矩形切割。
4. **背景微纹理**
   - 仅在纯色纸面/过渡屏叠加 `3%–5%` 极轻纸张颗粒或细点阵网格；实景插画区保持通透干净。

### 3.2 八级语义 Z-Index 夹心栈（v2.1 采纳灵感 #01 分层贴纸）

| 层级 | Token | `z-index` | 职责与交互规则 |
|---|---|---|---|
| `L0-bg` | `--z-bg` | `10` | 纯净场景背景（无人物、无文字、无 UI） |
| `L1-a` | `--z-stickers-back` | `15` | 后层氛围/涂鸦贴纸（爆炸星芒、白边拍立得），位于背景之上、巨字与前景之下，桌面端可自由拖拽穿插 |
| `L2-title` | `--z-title` | `20` | 满幅空间压头巨字层，**夹在后层贴纸与中层贴纸/前景之间**，`pointer-events: none` |
| `L1-b` | `--z-stickers-mid` | `25` | 中层核心状态贴纸（`SLEEPY MODE`、`13:14` 弯箭头、`low-battery`），压在巨字之上、钻入前景人物与书桌之后，桌面端可自由拖拽并柔和停留在拖放位置（无复位按钮） |
| `L3-fg` | `--z-fg` | `30` | 透明底前景人物（抱枕趴睡 + 一只手向前伸）+ 桌面实体遮挡层，自然压住巨字下缘，**强制 `pointer-events: none`** 允许鼠标穿透抓取背后贴纸 |
| `L4-cta` | `--z-cta` | `40` | 首屏左下角 `Scroll to wake` 主 CTA 与独立高层彩蛋气泡浮层（保证点击贴纸的中文提示永不被人物/大字遮挡） |
| `L5-nav` | `--z-nav` | `50` | 极低存在感无框顶栏、进入故事后的底部黑胶进度胶囊 |
| `L6-overlay` | `--z-overlay` | `60` | `RECRUITER` 全屏暖白简历抽屉、详情弹窗（支持 `Esc` 关闭） |

### 3.3 空间网格与双端安全区
- **舞台容器**：`100dvh`，安全外边距桌面端 `clamp(24px, 4vw, 64px)`、移动端 `20px`，兼容 `env(safe-area-inset-*)`，全站 `overflow-x: clip`（严格 `0px` 横向溢出）。
- **桌面端（`1440×900` 基准，严守 `1280×720` 小笔记本底线）**：
  - 舞台满幅构图，但在 `1280×720` 下保证**顶栏（`<=52px`）+ 压头巨字 + 人物面部与核心姿态 + 左下主 CTA**全部落在一屏内无裁切。
  - 简历/信息阅读区：`max-width: 1120px` 居中，12 列网格，`24px` gutter，正文列宽 `<= 68ch`。
- **移动端（`390×844`）**：
  - 贴纸自动收敛至人物外侧/上下安全带，严禁挡脸或盖住核心文字；所有可点元素最小热区 **`44×44px`**。

---

## 板块 4 · 极低存在感导航、黑胶进度条 & 双模式

### 4.1 极简无框顶栏（`<= 52px`）
- **形态**：透明悬浮、**无整条底栏、无底部分割线**（取自 *Ponpon Mania*，避开 *Michael Dolejš* 底部宽白条遮挡正文的缺陷）。
  - 左：极轻纯文本字标 `YUBAI.`（点击回顶）
  - 中：`Story` · `Projects` · `About`（纯文字低存在感锚点，移动端自动收起）
  - 右：`STORY | RECRUITER` 半透轻磨砂双态开关（含滑动圆钮、`aria-pressed`、键盘可控）
- **随滚动隐退（Auto-Fade on Scroll）**：首屏静止时三段可见；向下滚入故事幕后，中间锚点与左标自动淡隐，仅保留右上角极轻的 `STORY | RECRUITER` 切换开关（悬停顶部区域或向上回滚时柔滑浮现）。

### 4.2 黑胶专辑迷你进度胶囊（故事幕启用，Hero 首屏不显示）
- 呼应房间黑胶墙与 `HAPC Vinyl` 字体，滚动进入后续分幕后在底部居中浮现一颗极轻迷你胶囊（宽 `<= 240px`），常显当前幕名 + 细进度条 + `13:14` 剧情时钟（不做悬停前完全隐藏的盲盒交互），点击或悬停展开章节快跳。

### 4.3 `STORY | RECRUITER` 双模式规范
- 默认 `STORY` 模式；切换 `RECRUITER` 时在 `L4-overlay`（`z-index: 60`）原位拉起**全屏暖白编辑感纸面简历视图**，不跳转页面、不丢阅读滚动位置。
- `RECRUITER` 视图内彻底收起街头高饱和噪点与漫画动效，按 **顶部定位摘要 → 4 个已确认核心项目（校园智能体竞赛 / AIRP OS / WorkBuddy / 自制网站代 PPT）→ 教育/技能/实习区块** 组织。
- **零编造红线**：所有尚未提供的履历/数据/链接一律以规范 `[ 待填入 ]` 占位槽呈现。
- 支持右上角按钮、点击外部遮罩或按 **`Esc`** 平滑关闭，并把焦点还给触发开关。

---

## 板块 5 · 动效语法、贴纸微交互与无障碍规范

### 5.1 技术栈硬约束
- **Astro 7 静态站点 + 原生现代 CSS 变量 + GSAP 3.15（含 `ScrollTrigger`）**；严禁引入 React / Vue 等重运行时框架；保留完整语义化 DOM（避开纯 WebGL 丢失键盘与读屏可访问性的短板）。

### 5.2 双轨动效体系
1. **叙事镜头轨（Cinematic Scroll）**
   - 首屏入场总时长 **`<= 1.0s`**：顶栏轻落 → 压头巨字微抬显影 → 3 组白边贴纸 `stagger: 0.08`、`back.out(1.6)` 轻弹入场 → 左下 `Scroll to wake` 淡入。
   - 滚动衔接：`ScrollTrigger` + `scrub: 0.8` 自然视差离场（全站仅故事线「摔倒捡文件」1 处硬锁，其余绝不锁滚动）。
   - 同时支持鼠标滚轮、触屏滑动与键盘（`Tab` / `Enter` / `Esc` / 方向键）操作。
2. **物理触感轨（Tactile Stickers & Micro-Parallax）**
   - 桌面端鼠标 2.5D 微视差（`gsap.quickTo` 60fps）：`L0-bg ±4px` / `L1-title ±8px` / `L0-fg ±6px` / `L2-stickers ±12px`；**移动端（`pointer: coarse` / `< 768px`）自动关闭**。
   - 贴纸待机：错峰呼吸浮动（`3.5–4.5s`，`±4px`）；Hover 抬升拉影；点击短促弹性回弹（`0.94 -> 1.04 -> 1`）并切出轻量彩蛋气泡，或支持安全区内轻拖松手弹性归位。

### 5.3 性能与无障碍红线
- 仅动画 **`transform` 与 `opacity`**（严禁动画 `width / height / top / left`）。
- CSS（`@media (prefers-reduced-motion: reduce)`）与 JS（`window.matchMedia`）双端同步响应减动效偏好，开启后跳过所有入场、浮动与视差，直接呈现清晰终态。
- **全站零 Emoji**，全部图标使用内联 SVG；交互元素具备清晰 `:focus-visible` 焦点环与 `>= 44×44px` 触控热区。
