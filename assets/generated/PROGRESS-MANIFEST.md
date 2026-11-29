# 任务书 00 · 资产生成进度交接单（Wave 1 完成 / 明日续跑清单）

- **日期**：2026-11-28
- **依据规范**：`D:\yubai-memory\story\任务书-00-全局原型图生图资产生成.md`
- **已完成进度**：**11 / 21 项**（3 枚全站关键锚点锁定 + 批次 P2 全套 8 件透明道具 100% 交付验收）
- **暂停原因**：内置图片生成模型达到约 5 小时配额上限（HTTP 429 `RESOURCE_EXHAUSTED`），待次日配额重置后无缝续跑剩余 10 项。

---

## 一、已完成并验收的资产（11 项 · 无需重做）

### 批次 P0（1 / 3）
- [x] **`H0-A` Hero 纯净房间背景层**（**已锁定为 `H0-B` / `H0-C` / `shot-07` / `shot-10` 唯一场景锚点**）
  - 交付：`D:\yubai-memory\site\public\assets\hero\hero-bg-room.webp`（`1376×768`，`64.8 KB` ≤ 350 KB）
  - 归档：`D:\yubai-memory\assets\generated\hero-bg-room.png`

### 批次 P1（2 / 10）
- [x] **★ `shot-04` 颜艺惊愕标尺**（**已锁定为全站画风 B `ramonn90 × Spider-Verse × Arcane` 唯一标尺锚点**）
  - 交付：`D:\yubai-memory\site\public\assets\story\shot-04-shock-face.webp`（`1024×1024`，`193.9 KB` ≤ 220 KB）
  - 归档：`D:\yubai-memory\assets\generated\story\shot-04-shock-face.png`
- [x] **`shot-06` 桌面 4 份文件伏笔格**（**已锁定 4 份文件外观与色标：钴蓝 `#2349A8` / 警报红 `#E03A2E` / 涂鸦黄 `#FFD23F` / 薄荷绿 `#16C198`，供 `shot-08` / `shot-09` 强呼应**）
  - 交付：`D:\yubai-memory\site\public\assets\story\shot-06-desk-papers.webp`（`1376×768`，`78.5 KB` ≤ 220 KB）
  - 归档：`D:\yubai-memory\assets\generated\story\shot-06-desk-papers.png`

### 批次 P2 · 破框透明道具贴图包（8 / 8 · 100% 完成）
全部已通过 `#F6F3EB` 浅底与 `#18181B` 深底双底 Alpha 边缘质检，无杂边白边、无镂空穿帮、0 乱码文字：
- [x] `D:\yubai-memory\site\public\assets\props\prop-headphones-15c.png`（`686×1011`，`502.1 KB`）
- [x] `D:\yubai-memory\site\public\assets\props\prop-badge-mbac.png`（`663×881`，`503.3 KB`）
- [x] `D:\yubai-memory\site\public\assets\props\prop-ipad-stickers.png`（`797×880`，`664.3 KB`）
- [x] `D:\yubai-memory\site\public\assets\props\prop-tote-jojo.png`（`493×929`，`584.8 KB`）
- [x] `D:\yubai-memory\site\public\assets\props\prop-paper-sheet-1.png`（`627×752`，`147.4 KB`，钴蓝角标）
- [x] `D:\yubai-memory\site\public\assets\props\prop-paper-sheet-2.png`（`600×752`，`135.0 KB`，警报红角标）
- [x] `D:\yubai-memory\site\public\assets\props\prop-paper-sheet-3.png`（`622×752`，`143.2 KB`，涂鸦黄角标）
- [x] `D:\yubai-memory\site\public\assets\props\prop-paper-sheet-4.png`（`611×752`，`143.6 KB`，薄荷绿角标）

---

## 二、明日续跑清单（剩余 10 项 · 推荐执行顺序）

> **注意**：`image-generator` 单次最多挂 3 张参考图，按下方锁定锚点组合挂图最稳。

### 第一步：补齐 P0（解锁《任务书-01-Hero页-v2》）
1. [ ] **`H0-B` (`site/public/assets/hero/hero-fg-subject.png`)**
   - 工艺：以 `D:\yubai-memory\assets\generated\hero-bg-room.png` 为底图 + `01-character-3view.jpg` + `10-hero-style-ref.webp`（仅借机位与趴睡高度，严禁其文字/贴纸/UI）图生图生成 `hero-composed.png`（确认发丝顶位于纵向 `32%–38%`），再精准发丝抠像输出透明 `hero-fg-subject.png`，与 `hero-bg-room.webp` + `14:30 INTERVIEW` 夹心叠图验收。
2. [ ] **`H0-C` (`site/public/assets/hero/hero-end-room.webp`)**
   - 工艺：强绑定 `D:\yubai-memory\assets\generated\hero-bg-room.png` 同机位图生图（椅子歪离、桌面收空仅留合上笔记本、左门帆布袋已拿走、白纱微扬、下午暖斜光）。

### 第二步：补齐 P1 剩余 8 镜
- **画风 B（统一挂 `D:\yubai-memory\assets\generated\story\shot-04-shock-face.png` 为画风锚）**：
  3. [ ] `shot-01-phone-vibe.webp`（`3:4`，手机 100% 空白发光屏）
  4. [ ] `shot-02-push-away.webp`（`16:9`，左推发光白屏手机、右埋头露耳机与黑绳手环）
  5. [ ] `shot-03-look-up.webp`（`3:4`，挂 `01-character-3view.jpg` + `shot-04`，呆毛+眼镜滑鼻梁+睡印）
  6. [ ] `shot-05-find-glasses.webp`（`16:9`，左残影摸桌、右眼镜挂胸前衣领+耳机）
  7. [ ] `shot-08-fall-topdown.webp`（`3:4`，挂 `shot-04` + `shot-06` + `01-character-3view.jpg`，正俯视扑地+4 色标纸飞散）
  8. [ ] ★ `shot-09-pickup-lock.webp`（`16:9`，挂 `shot-06` + `shot-04`，木地板上 4 份同色标纸 **100% 互不重叠**留宽间距）
- **画风 A（统一挂 `D:\yubai-memory\assets\generated\hero-bg-room.png` 为场景锚）**：
  9. [ ] `shot-07-rush-door.webp`（`16:9`，挂 `hero-bg-room.png` + `01-character-3view.jpg` + `04-tote-jojo.jpg`，玄关塞文件换鞋）
  10. [ ] `shot-10-door-light.webp`（`16:9`，挂 `hero-bg-room.png` + `01-character-3view.jpg` + `04-tote-jojo.jpg`，背影迈出半开木门迎暖白阳光）
