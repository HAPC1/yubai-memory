# 任务书 01 · Hero 首屏可交互原型（Yubai Memory）

- **日期**：2026-11-28
- **项目路径**：`D:\yubai-memory`（前端工程位于 `D:\yubai-memory\site`）
- **Figma 全站排版原型 v2**：https://www.figma.com/design/aynvNMOah43057sIgiJwDm?node-id=12-89
- **当前阶段**：逐页打磨原型 —— **本任务仅聚焦「第 01 页：首屏 Hero」**

---

## 一、任务目标与严格边界

### 1. 本次交付目标
在 `D:\yubai-memory\site` 内落地**单占一屏（`100dvh`）的高保真可交互 Hero 首屏原型**，高度还原「清透 · 潮玩 · 街头 · 类 3D 拟真漫画」视觉气质，实现完整分层布局、玻璃态顶栏、`STORY | RECRUITER` 模式切换、街头白边模切贴纸动效、以及桌面端与手机端（390px）的双端自适应验收。

### 2. ⛔ 明确边界（严禁越界）
- **只做 Hero 首屏 + 底部用于验证滚动离场动效的极简占位过渡区**（标注“下一屏：镜 01 手机震动漫画分镜”）。
- **不做**后续漫画分镜、颜艺全屏特写、Three.js 桌面装置、摔倒捡文件硬锁、以及七幕正式内容（这些留到后续逐页任务书单独做）。
- **不擅自编造** AP 的个人履历/自我定位文案——在 `RECRUITER` 模式抽屉/视图中留清晰的结构化占位槽位即可。

---

## 二、必看参考资产（开工前必须先 `read_file` 查看）

所有真实个人素材已归档至 `D:\yubai-memory\assets\refs\`：

| 文件 | 角色与用途 |
|---|---|
| `D:\yubai-memory\assets\refs\10-hero-style-ref.webp` | **⭐ 最高视觉锚点**：Hero 构图、色彩氛围、超大景深标题、玻璃态顶栏、白边贴纸、左下胶囊按钮全以此为准 |
| `D:\yubai-memory\assets\refs\01-character-3view.jpg` | **主角定稿三视图**（覆盖旧文档短裤设定：水洗炭灰宽松短袖 T 恤 + 黑阔腿裤 + 银色细框方形眼镜 + 颈挂黑色头戴耳机 + 双腕细黑绳） |
| `D:\yubai-memory\assets\refs\02-room-3d.webp` | 卧室 3D 房间总资产（冷灰蓝墙、黑胶墙、右窗白纱、左门挂 JOJO 帆布袋/领带、L 型深木书桌） |
| `D:\yubai-memory\assets\refs\04-tote-jojo.jpg` | 门后挂着的 JOJO 漫画印花帆布袋 |
| `D:\yubai-memory\assets\refs\06-headphones-15c.jpg` | 15¢ / 4 FOR 3 贴纸黑色头戴式耳机 |
| `D:\yubai-memory\assets\refs\07-badge-mbac.jpg` | 桌面右下 MBAC 灰色挂绳工牌 |
| `D:\yubai-memory\assets\refs\08-ipad-stickers.jpg` | 桌面左下贴满摇滚/漫画贴纸的银壳 iPad |

背景文档（按需速览，遇到新旧冲突以本任务书和 `refs/` 新图为准）：
- `D:\yubai-memory\story\项目交接包.md`（最高原则：**叙事只是手段，信息清晰展示第一位**）
- `D:\yubai-memory\story\故事线v2.md`

---

## 三、视觉美学与分层结构规范

### 1. 美学关键词
**清透 · 潮玩 · 街头 · 类 3D 拟真漫画**
- 拒绝灰扑扑的企业风/泛滥紫色渐变/廉价 AI 模板；
- 主视觉是真实 3D 拟真卧室正午趴睡场景，叠加 **磨砂玻璃态 UI + 街头超大奶油白粗标题 + 白色粗描边模切贴纸（Die-cut Vinyl Stickers）**。

### 2. 五层 Z-Index 空间层次（核心还原点）

1. **L0 · 场景视觉层（Full-bleed Cover）**
   - 首期原型直接将 `10-hero-style-ref.webp` 拷贝至 `site/public/assets/hero/` 作为底图承载（**注意处理**：原参考图里已自带测试文字和重复的 `low-battery` 贴纸，原型实现时需二选一清晰处理：
     - **方案 A（推荐，最干净可控）**：先以 `02-room-3d.webp` 房间或精裁/去字图做底层，或保留清晰分层槽位结构（`bg-room` / `fg-character` / `fg-desk`），将所有 UI、标题、贴纸全部走纯 HTML/CSS/SVG 渲染，并在说明中标注后续替换无字精修分层 PNG 即可无缝升级；
     - **方案 B**：若暂时复用 `10-hero-style-ref.webp` 做氛围参考，必须避免 HTML 贴纸与图内自带贴纸重叠打架——建议优先采用 **分层清洁画布 / 局部遮罩或先产出无字纯净底图**，确保文字 100% 走代码层！）
   - 遵守原铁律：**所有页面文字、时钟、导航、贴纸 100% 走 HTML/SVG 代码层，绝不把文案写死在图里**。

2. **L1 · 景深超大主标题层**
   - 文案：`14:30 INTERVIEW`
   - 样式：超粗压缩无衬线字体（如 `Anton` / `Oswald 700` / `Impact` 备选 + `font-display: swap`），奶油白 `#F6F2E7`，横向铺满约 90–94% 视口宽（`clamp(3.2rem, 11.5vw, 11rem)`），紧字距 `-0.02em`，微弱环境投影。
   - **空间景深设计**：代码结构必须天然支持 **「背景层 (z-10) → 超大字层 (z-20) → 前景人物遮挡层 (z-30)」** 三明治夹层（即使当前先用占位前景层，容器层级与视差钩子必须一次写对，后续换上抠好的人物透明 PNG 立刻出“头压文字”的立体景深）。

3. **L2 · 潮玩街头白边模切贴纸层（纯 HTML + 内联 SVG，z-40）**
   - 视觉规范：粗白描边（类似实体不干胶贴纸轮廓）+ 黑底/白底高反差 + 微倾角度 + 硬投影。
   - 严格只放 **3 组贴纸**（修正参考图 10 中 `low-battery` 重复出现两次的 AI 瑕疵）：
     1. **`SLEEPY MODE`**（人物左上方，微倾 `-6deg`，手绘感粗体白边贴纸）
     2. **`13:14` + 手绘白色弯箭头**（人物左侧指向胳膊/脸部，微倾 `-5deg`；**定死剧情时间 `13:14`，绝不做实时时钟判断**）
     3. **`low-battery` 电池红格组合贴纸**（人物右上方，微倾 `+6deg`，单组整合红格低电量 SVG 电池图标 + `low-battery` 标签，红格带极轻微脉冲呼吸）

4. **L3 · 顶部磨砂玻璃态导航栏（Fixed, z-50）**
   - 外观：浮动圆角胶囊条（桌面端左右留安全距 `24px–32px`，顶部 `20px`），`backdrop-filter: blur(16px)`，半透明深色玻璃底 `rgba(18, 20, 25, 0.56)` + `1px solid rgba(255, 255, 255, 0.16)` 细描边。
   - 左中右三段结构：
     - **左**：`YUBAI.`（粗体字标，点击回到顶部）
     - **中**：`Story` · `Projects` · `About`（干净锚点，移动端自动收起防拥挤）
     - **右**：**`STORY | RECRUITER` 模式切换开关**（真实可点击、带滑动白圆钮、键盘可聚焦、`aria-pressed` 可访问）。

5. **L4 · 左下角入口 CTA（z-40）**
   - 白色高对比胶囊按钮：`Scroll to wake`（圆角 `999px`，纯白底 `#FFFFFF` + 深墨黑字 `#14161A`，高度 `48px`，带微弱阴影，hover 轻抬 `2px` + 轻微阴影扩散，点击平滑滚动到 Hero 下方的“下一屏过渡占位区”）。

---

## 四、核心交互与动效规范（GSAP + 零冗余）

1. **`STORY | RECRUITER` 双模式切换（必须真实可用）**
   - 默认 **`STORY` 模式**：展示完整的清透潮玩 3D 叙事首屏。
   - 切换 **`RECRUITER` 模式**：丝滑展开/切换为**极简高对比「面试官极速简历速览层」**（白/浅灰清透卡片面板，包含：个人头图/姓名占位、幕0 一句话定位【待填槽】、教育/技能【待填槽】、4 个已有真实项目摘要——校园智能体竞赛 / AIRP OS / WorkBuddy / 自制网站代 PPT、实习【待填槽】、以及返回 `STORY` 模式按钮）。
   - 原则：不刷新页面、状态清晰、支持 `Esc` 键关闭返回 `STORY`。

2. **首屏入场动效（GSAP Timeline，总时长 ≤ 1.0s）**
   - 玻璃导航条轻下滑入 → `14:30 INTERVIEW` 微抬显影 → 3 张潮玩贴纸按 `stagger: 0.08` 弹性 pop-in（`back.out(1.6)`）→ `Scroll to wake` 淡入。

3. **桌面端微视差 & 贴纸呼吸**
   - 鼠标移动触发极克制的 2.5D 分层视差（背景 ±4px / 超大字 ±8px / 贴纸 ±12px，使用 `gsap.quickTo` 保证 60fps 无抖动）。
   - 3 张贴纸以不同相位做 3.5–4.5s 周期微幅上下浮动（`±4px`）。
   - **移动端（`pointer: coarse` / `< 768px`）自动关闭鼠标视差**。

4. **向下滚动离场衔接（GSAP `ScrollTrigger` + `scrub: 0.8`）**
   - Hero 下方加一个 `100vh` 的轻量占位区（标注“下一屏 · 镜 01 手机震动漫画分镜（待下一任务书开发）”）。
   - 当用户从 Hero 向下滚动时：`14:30 INTERVIEW` 微放大并淡出、贴纸轻微向上漂散、玻璃顶栏自动保持吸顶可见。

5. **无障碍与性能铁律**
   - 完整响应 `@media (prefers-reduced-motion: reduce)`（同时在 JS 中用 `window.matchMedia('(prefers-reduced-motion: reduce)')` 跳过视差、浮动与入场动画，直接渲染最终清晰态）。
   - 仅动画 `transform` 和 `opacity`（严禁动画 `width/height/top/left`）。
   - 零 Emoji 图标，所有图标用内联 SVG。

---

## 五、技术栈与代码架构约束（⛔ 硬决定）

- **框架**：Astro 7 静态站点（`D:\yubai-memory\site`，注意当前 `node_modules` 尚未安装，开工第一步先在 `site/` 内运行 `npm install`）。
- **动效库**：仅使用已写入 `package.json` 的 **GSAP 3.15 + `ScrollTrigger`**。
- **严禁引入 React / Vue / Tailwind 以外的重运行时框架**（原生现代 CSS 变量即可，保持零冗余、首屏轻量，方便后续部署 GitHub Pages）。
- **模块化拆分**（为后续逐页开发留干净接口）：
  - `site/src/data/hero.ts` — Hero 文案、贴纸配置、`RECRUITER` 速览数据（后续填洞只改 data 文件）
  - `site/src/components/Navbar.astro` — 顶部玻璃态导航与 `STORY | RECRUITER` 开关
  - `site/src/components/Hero.astro` — 五层结构 Hero 首屏
  - `site/src/components/RecruiterOverlay.astro` — 面试官极速简历速览视图
  - `site/src/scripts/hero.js` — GSAP 入场、视差、`ScrollTrigger` 离场与模式切换逻辑
  - `site/src/pages/index.astro` — 装配 Hero + 下屏过渡占位

---

## 六、验收标准（完工前逐条自检）

- [ ] `npm run build` 在 `D:\yubai-memory\site` 零报错通过。
- [ ] **Desktop (`1440×900` & `1280×720`)**：Hero 严格单占一屏 `100dvh`，无纵向溢出、无横向滚动条；玻璃顶栏、超大标题、3 张不重复贴纸、`Scroll to wake` 视觉层级分明。
- [ ] **Mobile (`390×844`)**：顶栏单行不挤爆；贴纸不遮挡人物脸部且不出屏；按钮/开关触控热区 ≥ `44×44px`；正文可读 ≥ `16px`；无横向滚动。
- [ ] **`STORY | RECRUITER` 开关**可点击切换，键盘 Tab + Enter/Space + Esc 可控，速览层信息一目了然。
- [ ] **`Scroll to wake` 与滚轮滚动**能平滑触发 `ScrollTrigger` 离场动效并进入下一屏占位区。
- [ ] **`prefers-reduced-motion: reduce`** 生效，无强制动效。
- [ ] 视觉实测截图确认无重叠、无截断、无未加载破图；如果用户需要在本机浏览器预览，按需启动外网/本机可访问预览并给出明确地址（或导出单文件预览便于手机查看）。

---

## 七、后续页面路线（供上下文参考，本任务不实施）

1. **Page 01（本任务）**：Hero 首屏单占一屏 + `STORY | RECRUITER` 总控框架
2. **Page 02**：颜艺前 3 镜类 3D 漫画分镜（手机震动 / 磨蹭 / 抬头）
3. **Page 03**：2D 颜艺全屏特写 + 幕 0 个人信息单占一屏
4. **Page 04**：找眼镜过渡分镜 + Three.js 轻量化桌面物件交互装置（幕 1 教育 + 幕 2 技能）
5. **Page 05**：玄关出门 → 2D 摔倒俯视 → 4 份散落文件硬锁拾取
6. **Page 06**：项目瀑布流（含 2D 颜艺②）+ 实习冷色工位 + 学校经历
7. **Page 07**：出门过曝白光 → 空房间 `The end. Start again.` 首尾闭环
