# 任务书 01 · Hero 首屏可交互原型（v2 · 依据 DESIGN-SPEC 定稿）

- **日期**：2026-11-28
- **状态**：🟢 待执行（已取代旧版 `任务书-01-Hero页.md`）
- **前置规范（SSOT）**：[DESIGN-SPEC.md](file:///d:/yubai-memory/story/DESIGN-SPEC.md)
- **前置资产依赖**：[任务书-00-全局原型图生图资产生成.md](file:///d:/yubai-memory/story/任务书-00-全局原型图生图资产生成.md)（P0 批次分层纯净资产）
- **工程路径**：`D:\yubai-memory\site`（Astro 7 + GSAP 3.15，依赖已安装）

---

## 一、任务目标与严格边界

### 1. 本次交付目标
在 `D:\yubai-memory\site` 内从零干净搭建 **第 01 页：Hero 首屏（`100dvh`）高保真可交互原型**，严格落地全站定稿设计规范：
- 真实 **三明治夹心景深**（纯净房间背景 → `HAPC Vinyl` 压头巨字 → 透明前景趴桌主角真实压住巨字下缘）；
- 借鉴 *Ponpon Mania* 的**极低存在感无框顶栏** + 滚动隐退机制；
- 借鉴 *Michael Dolejš* 并补齐护栏的 **3 组独立可交互白边模切贴纸**（Hover 抬升、点击彩蛋微气泡、桌面端安全区内轻拖拽回弹）；
- 原位拉起的 **暖白编辑感 `RECRUITER` 极速简历视图**（`ChillRoundF` 寒蝉全圆体 + `1px` 细线卡片 + `[ 待填入 ]` 规范槽位）；
- 桌面端（`1440×900` & `1280×720`）与移动端（`390×844`）双端验收通过。

### 2. ⛔ 明确边界（严禁越界）
1. **只做 Page 01（Hero 首屏）+ 下方 `100dvh` 极简暖白过渡占位区**（标注“下一屏：镜 01 手机震动漫画分镜”，用于验证 `ScrollTrigger` 离场与顶栏滚动淡隐）。
2. **绝不复用旧 7 幕骨架代码**：忽略此前 `site/src/pages/index.astro` 里的旧流程骨架，直接重写干净页面（`type-specimen.astro` 可保留作为字体检视 dev 路由）。
3. **严禁直接拿 `10-hero-style-ref.webp` 当生产底图**：该图内置了 AI 生成文字、顶栏假 UI 与重复的 `low-battery` 贴纸。**必须先跑完《任务书-00》的 P0 批次**，拿到无字纯净背景图 `hero-bg-room.webp` 与透明抠像前景图 `hero-fg-subject.png` 再装配。
4. **不编造任何个人履历**：`RECRUITER` 模式只写已确认的 4 个项目（`校园智能体竞赛`、`AIRP OS`、`WorkBuddy`、`自制网站代 PPT`），其余信息统一留 `[ 待填入 ]`。
5. **Hero 首屏保持纯净**：黑胶迷你进度胶囊仅在滚入后续故事幕时启用，**首屏不出现底部进度胶囊**，左下角只留白色胶囊主 CTA `Scroll to wake`。

---

## 二、视觉与分层落地细则（逐层对照 `DESIGN-SPEC.md`）

### 1. 本地字体加载（100% 本地 `.woff2`，零外链）
在 `site/src/styles/tokens.css` 注册并预加载以下已就绪字体：
- `HAPC Vinyl`：`/fonts/hapc/hapc-vinyl.woff2`（用于 `14:30 INTERVIEW` 压头巨字，追踪 `+0.008em`，严禁负字距）
- `Space Grotesk`：`/fonts/specimen/space-grotesk-var.woff2`（顶栏英文锚点、`Scroll to wake` CTA）
- `Space Mono`：`/fonts/specimen/space-mono-400.woff2` & `700.woff2`（`STORY | RECRUITER`、`13:14` 贴纸、时间戳，强制 `tabular-nums`）
- `ChillRoundF`：`/fonts/zh/chill-round-subset.woff2`（全站中文：贴纸气泡、过渡屏文案、`RECRUITER` 简历全部中文）

> 注：若 `RECRUITER` 或 Hero 中文文案新增了当前 `chill-round-subset.woff2` 未覆盖的汉字，开发收尾前需运行子集脚本重新生成完整覆盖的 `chill-round-subset.woff2` 并实测无回退系统黑体。

### 2. 八级夹心空间结构（`Hero.astro` · v2.1 采纳灵感 #01）

1. **`L0-bg`（`z-index: 10`）· 纯净房间背景层**
   - 载入 `site/public/assets/hero/hero-bg-room.webp`（`object-fit: cover`，宽幅居中偏上留出压头巨字呼吸带）。
   - 顶部极克制柔暗过渡遮罩（`height: 110px`，`linear-gradient(to bottom, rgba(20,22,26,0.34), transparent)`），保证无框顶栏文字清晰但不产生“栏条切割感”。
2. **`L1-a`（`z-index: 15`）· 后层氛围/涂鸦贴纸层（新增）**
   - 放置 2 枚氛围向白边模切贴纸：**白色手绘爆炸星芒**（右上方，一角藏于 `INTERVIEW` 背后）与 **白边拍立得生活照碎片**（左侧墙/书架边，一角藏于 `14:30` 下缘与左肩背后），桌面端可自由拖拽穿插在大字与前景人物之后。
3. **`L2-title`（`z-index: 20`）· 满幅压头巨字层**
   - 文案：`14:30 INTERVIEW`（`<h1>`，语义完整且 `pointer-events: none`）。
   - 排版：`HAPC Vinyl`，奶油白 `#F6F2E7`，桌面端 **`clamp(4.25rem, min(14.6cqw, 28cqh), 15.5rem)`**（横跨约 `94%` 视口宽），移动端双行 `clamp(3.75rem, 25cqw, 6.75rem)`，行高 `0.92`，字距 `+0.008em`，空间柔影 `0 12px 32px rgba(18, 20, 26, 0.26)`。
   - **空间位置**：定位于画面中上方，下缘自然被前景抱枕趴睡主角的头顶发丝遮挡约 `20%–28%`，制造真实的 2.5D 舞台纵深。
4. **`L1-b`（`z-index: 25`）· 中层 3 组核心状态贴纸（原 `z-40` 下移）**
   - **3 组核心状态贴纸**（纯 HTML + 内联 SVG + `4px–6px` `#FAF8F3` 实心白边模切），压在 `14:30 INTERVIEW` 之上，但**位于 `z-30` 前景人物与书桌之下**，往人物/桌面方向拖时真实“钻进人物/桌子后面”：
     1. **`SLEEPY MODE`**（人物左上方，初始倾角 `-6deg`，深墨底 + 涂鸦黄 `#FFD23F` 点缀）
     2. **`13:14` + 手绘白边弯箭头**（人物左侧，初始倾角 `-5deg`，定死剧情时间 `13:14`，钴蓝 `#2349A8` 强调）
     3. **`low-battery` 红格低电组合贴纸**（人物右上方，初始倾角 `+6deg`，单组整合红格 SVG 电池图标 + `low-battery` 标牌，红格警报红 `#E03A2E` 轻脉冲呼吸，点击触发低电抖动彩蛋）
   - **自由拖拽与 Wrapper 隔离**：
     - Hover 强制抬升 `translateY(-4px) scale(1.04)` + 轻微摆角 + 投影拉深 + `cursor: grab`；
     - 桌面端使用 GSAP `Draggable`（`zIndexBoost: false`，安全边界避开顶栏 `top >= 68px`）自由拖拽，松手带柔和短阻尼滑行**停留在拖放位置（不强制弹回、不出现复位按钮）**；
     - **外层 `[data-sticker-slot]` 负责 `ScrollTrigger` 滚动离场，内层 `[data-sticker-btn]` 负责 `Draggable` 位移**，拖乱后向下滚动从当前位置平滑飘散不瞬移；
     - 移动端（`< 768px`）自动收敛到安全带，关闭自由拖拽保留点击 Q 弹彩蛋，触控热区 `>= 44×44px`。
5. **`L3-fg`（`z-index: 30`）· 透明前景主体遮挡层**
   - 载入 `site/public/assets/hero/hero-fg-subject.png`（与 `hero-bg-room.webp` 逐像素对齐，**主角抱着枕头趴在深木书桌上睡觉、一只手向前自然伸出** + 左下复古票根贴纸 iPad + 机械键盘上缘 + 空白灰挂绳工牌 + 暖灰马克杯；**强制 `pointer-events: none`** 允许鼠标穿透抓取背后贴纸）。
6. **`L4-cta`（`z-index: 40`）· 左下主 CTA + 独立彩蛋气泡浮层**
   - 左下角纯白胶囊按钮 `Scroll to wake`（`#FAF8F3` 底、`#18181B` 墨黑字、高 `48px`、圆角 `9999px`、带极简向下内联 SVG 箭头）。
   - 点击任意 `z-15`/`z-25` 贴纸时，中文彩蛋气泡在 `z-40` 独立浮层动态定位弹出，永不被前景人物或巨字遮挡。
7. **`L5-nav`（`z-index: 50`）· 极低存在感无框顶栏（`Navbar.astro`）**
   - 高 `<= 52px`，固定悬浮于视口顶部 `16px–20px`，**无整条玻璃底框、无底部分割线**（借鉴 *Ponpon Mania*）。
   - 三段结构：左 `YUBAI.` · 中 `Story / Projects / About`（移动端收起） · 右 `STORY | RECRUITER` 轻磨砂半透双态胶囊（`backdrop-filter: blur(12px)`、`rgba(24,24,27,0.42)`、`1px solid rgba(255,255,255,0.22)`、`aria-pressed`）。
   - **随滚动淡隐**：页面向下滚动超过 `80px` 后，左侧字标与中间 3 个锚点自动 `opacity: 0` + `pointer-events: none` 隐退，**仅留右上角极轻的 `STORY | RECRUITER` 开关**；鼠标移入顶部 `72px` 热区或向上回滚时柔滑浮现。
8. **`L6-overlay`（`z-index: 60`）· `RECRUITER` 原位暖白简历视图（`RecruiterOverlay.astro`）**
   - 切至 `RECRUITER` 时，原位淡入全屏暖白纸面层（`#F6F3EB` 画布 + `#FAF8F3` 卡片 + `1px solid rgba(24,24,27,0.14)` 细边框 + `3%` 极轻纸张细点阵底纹，**彻底收起街头高饱和杂色与漫画动效**）。
   - 布局采用 `1120px` 12 列清晰扫读排版（借鉴 *Edwson*）：
     - 顶部摘要区：姓名/定位 `[ 待填入 · 幕 0 一句话自我定位 ]` + 联系方式/PDF 占位 + 醒目 `返回 STORY 叙事模式` 按钮；
     - 核心项目 4 卡（2×2 网格，移动端单列）：`校园智能体竞赛`、`AIRP OS`、`WorkBuddy`、`自制网站代 PPT`（标注真实定位框架，数据指标留 `[ 待填入 ]`）；
     - 教育 / 技能 / 实习 / 校园经历：规范 `[ 待填入 ]` 结构化占位卡。
   - 交互完整性：打开时锁定背景滚动并把焦点移入面板；支持右上角按钮、点击边缘或按 `Esc` 键平滑退出，恢复精确滚动位置并将焦点还给切换按钮。

---

## 三、动效编排与无障碍（`hero.js`，GSAP 3.15 + `ScrollTrigger`）

1. **首屏入场（总时长 `<= 1.0s`）**
   - 顶栏轻落（`y: -12 -> 0`, `0.38s`）→ `14:30 INTERVIEW` 微抬显影（`y: 22 -> 0`, `0.55s`）→ 3 组白边贴纸 `stagger: 0.08`、`back.out(1.6)` 弹性弹出 → `Scroll to wake` 淡入。
2. **桌面端 2.5D 微视差（`gsap.quickTo`，移动端自动关闭）**
   - 监听 `pointermove`（仅 `matchMedia('(pointer: fine) and (min-width: 768px)')`）：
     - `L0-bg`: `±4px`
     - `L1-title`: `±8px`
     - `L0-fg`: `±6px`
     - `L2-stickers`: `±12px`
3. **贴纸错峰呼吸 + 轻拖拽回弹**
   - 3 组贴纸分别按 `3.6s / 4.1s / 4.5s` 独立相位上下微浮 `±4px`；拖拽时自动暂停该贴纸浮动，松手弹性回位后恢复。
4. **滚动离场（`ScrollTrigger` + `scrub: 0.8`，不硬锁屏）**
   - 滚向下方 `100dvh` 暖白过渡占位区时：`14:30 INTERVIEW` 微放大 `1.06` 并柔滑淡出、3 组贴纸按不同速度轻微上漂散开、顶栏自动触发滚动淡隐只留 `STORY | RECRUITER`。
5. **减动效与性能底线**
   - CSS + JS 同步检测 `prefers-reduced-motion: reduce`：命中时跳过入场、视差、浮动与弹性动画，直接呈现最终清晰静态布局。
   - 仅动画 `transform` 与 `opacity`；零 Emoji，全部内联 SVG。

---

## 四、代码模块架构（`D:\yubai-memory\site`）

| 文件路径 | 职责 |
|---|---|
| `src/styles/tokens.css` | `DESIGN-SPEC.md` 全部色彩、字体 `@font-face`、Z-Index 与安全区 CSS 变量 |
| `src/data/hero.ts` | Hero 文案、3 组贴纸数据与彩蛋气泡、`RECRUITER` 模式结构化数据与 `[ 待填入 ]` 槽位 |
| `src/components/Navbar.astro` | 极低存在感无框顶栏 + 滚动淡隐状态钩子 + `STORY \| RECRUITER` 无障碍双态开关 |
| `src/components/StickerBadge.astro` | 白边模切乙烯基贴纸通用组件（支持内联 SVG 图标、彩蛋气泡与拖拽/点击钩子） |
| `src/components/Hero.astro` | 6 层夹心 Hero 舞台 + 左下 `Scroll to wake` CTA |
| `src/components/RecruiterOverlay.astro` | 原位全屏暖白编辑感简历视图 |
| `src/scripts/hero.js` | GSAP 入场、`quickTo` 视差、贴纸安全区拖拽回弹、`ScrollTrigger` 离场、顶栏淡隐与双模式焦点管理 |
| `src/pages/index.astro` | 装配 Page 01 Hero + 底部 `100dvh` 下一屏过渡占位区 |

---

## 五、交付验收清单（完工前逐项实测）

- [ ] `$env:ASTRO_TELEMETRY_DISABLED='1'; npm run build --prefix D:\yubai-memory\site` 零报错通过。
- [ ] **字体自检**：所有本地 `.woff2`（`HAPC Vinyl`、`Space Grotesk`、`Space Mono`、`ChillRoundF`）HTTP 200 加载，零系统字体回退，`14:30 INTERVIEW` 字距舒展无粘连。
- [ ] **夹心景深自检**：`hero-fg-subject.png` 边缘干净无白边/灰边，人物头顶真实压在 `14:30 INTERVIEW` 下缘前方。
- [ ] **Desktop `1440×900` & `1280×720`**：严格单占 `100dvh`，顶栏 + 巨字 + 人物 + 3 组不重复贴纸 + `Scroll to wake` 全部落在安全区内不裁切；0px 横向溢出。
- [ ] **Mobile `390×844`**：顶栏单行清爽；贴纸不挡脸不越界；触控热区 `>= 44×44px`；正文 `>= 16px`；0px 横向溢出。
- [ ] **交互自检**：贴纸 Hover 抬升、点击出彩蛋、桌面端轻拖拽松手回弹不挡文字；向下滚动触发平滑离场且顶栏自动淡隐；`STORY | RECRUITER` 鼠标与键盘（`Tab` / `Enter` / `Esc`）双通。
- [ ] **无障碍自检**：`prefers-reduced-motion: reduce` 生效；控制台 0 Error / 0 404。
