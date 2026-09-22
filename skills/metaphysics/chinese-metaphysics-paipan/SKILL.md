---
name: chinese-metaphysics-paipan
description: "八字/星盘/紫微命理排盘与整合解读：mingyu-core 实算 + 三层人格报告。用户重仪式感，需间接推算生辰。"
version: 1.0.0
author: 余白
license: MIT
platforms: [windows, linux, macos]
metadata:
  hermes:
    tags: [bazi, astrolabe, metaphysics, paipan, mingyu, 八字, 星盘, 算命]
---

# 命理排盘与整合解读（chinese-metaphysics-paipan）

用户（2005-10-06 酉时生，内蒙赤峰松山区）对玄学/命理有深度兴趣。本技能覆盖：八字/西洋星盘/紫微等排盘的完整链路，以及"命理人格整合报告"的产出方法。

## 触发条件

- 用户要求排盘、算命、看八字/星盘/紫微、合婚、看大运流年
- 用户要求"结合八字/星盘讲讲我是什么样的人"、"写整合报告"
- 用户提到 mingyu、排盘工具、生辰推算

## 工具准备（mingyu-core，已装好）

- 仓库：`D:\hermers\hermes_portable\.hermes\workspace\mingyu_new\`
- 依赖：pnpm 11.9.0（`npm install -g pnpm@11.9.0`，Windows git-bash 下 corepack 路径损坏不可用）
- 首次/改动后必须构建 core 包：`pnpm --filter mingyu-core build`（否则 import 报 MODULE_NOT_FOUND）
- 仓库克隆失败重试：用 `git clone --depth 1`；旧目录被占用时克隆到新名字（如 mingyu_new），不要 rm -rf（会触发审批）

## 排盘用法

```js
import { createMingyuClient } from 'mingyu-core/client';
const client = createMingyuClient();
const result = await client.safe.birth({
  gender: 'male', calendarType: 'solar',
  year: 2005, month: 10, day: 6,
  hour: 18, minute: 30,          // 星盘必须精确到分钟
  location: { name: '赤峰市松山区', latitude: 42.28, longitude: 118.93, timeZoneId: 'Asia/Shanghai' },
}, { systems: ['bazi', 'astrolabe'] });   // ⚠️ 默认只算 bazi，必须显式列 systems
```

- 八字可用 `timeIndex`（0-12，酉时=9）替代时分；星盘则必须给 hour+minute
- 字段映射与输出结构详见 `references/mingyu-core-api.md`
- 用户真实出生地：赤峰松山区 42.28N/118.93E（升牛6°51′ 基于此坐标；行星落座与地点无关，宫位才依赖地点）

## 关键坑

1. **systems 不传 = 只有八字**。星盘/紫微必须 `{ systems: ['bazi','astrolabe'] }`
2. **星盘报 `PRECISE_TIME_REQUIRED`**：timeIndex 不够，给 hour/minute
3. **星盘报 `LATITUDE_REQUIRED`**：必须给 location.latitude/longitude
4. 出生地未知时：行星落座照算（纯天文），宫位/上升待真实坐标校准——明确告知用户这一点
5. 脚本放 mingyu_new 目录下用 `node xxx.mjs` 跑，产物用完可清理，保留 paipan_final.mjs 供复用

## 用户偏好（重要，违反会惹恼用户）

- **重仪式感**：推算生辰要用间接问答（季节/时辰/五行比喻），绝不直接追问"你几点生的"
- **结果入画像**：排盘结果写入 `USER.md`（§ 分隔格式），不要只存在临时脚本里
- **前台简洁**：后台操作细节不展示，完成后只说 ok；解读报告是例外（用户明确要内容）
- **简洁回复**：解读要短句有分量，不堆术语；整合报告可结构化（表格/分层）
- 回复前用 humanizer 去 AI 味（见 humanizer 技能）

## 整合报告结构（templates/命理人格整合报告.md）

八字+星盘+MBTI 三层合并解读：命盘总览表 → 人格三层结构（外壳/内核/底核）→ 跨系统共振 → 天赋/课题清单 → 大运流年 → 一句话总结。用盘面实算数据，不编造。

## 验证

- 排盘脚本退出码 0、输出含四柱/planets/angles 即通过
- 画像更新后 `grep -c "^§" USER.md` 确认条目分隔完好
