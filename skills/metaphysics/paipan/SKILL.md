---
name: paipan
description: "八字/星盘排盘 via mingyu-core。排盘、算命、看八字、占星时用。"
version: 1.0.0
author: 余白
license: MIT
platforms: [windows, linux, macos]
metadata:
  hermes:
    tags: [paipan, bazi, astrolabe, mingyu, metaphysics, divination]
---

# 排盘（mingyu / 命语）

用户要算八字、星盘、紫微等命理盘时用本技能。底层是开源项目 [mingyu](https://github.com/Brhiza/mingyu)（命语）的本地算法包 `mingyu-core`：确定性代码排盘，AI 只负责解读。

## 环境位置（本机）

- 仓库克隆在：`D:\hermers\hermes_portable\.hermes\workspace\mingyu_new\`（首次 clone 时 `mingyu` 目录被 git 进程锁住，mv/rm 报 Device or resource busy，克隆到新目录名即可）
- 依赖：`pnpm@11.9.0`（用 `npm install -g pnpm@11.9.0` 装；corepack 在 git-bash 下路径损坏不可用）
- **必须先构建 core 包**，否则 import 报 `ERR_MODULE_NOT_FOUND`：
  ```bash
  cd D:/hermers/hermes_portable/.hermes/workspace/mingyu_new
  pnpm --filter mingyu-core build
  ```

## 核心 API

```js
import { createMingyuClient } from 'mingyu-core/client';
const client = createMingyuClient();
const result = await client.safe.birth(profile, { systems: ['bazi', 'astrolabe'] });
// safe 版本返回 { ok, data | error }，error 带结构化 diagnostics，比裸异常好排查
```

profile 字段：
- `gender`: 'male' | 'female'（星盘必须明确性别，否则 GENDER_REQUIRED）
- `calendarType`: 'solar'（公历）
- `year/month/day`: 公历生日
- 八字模式：`timeIndex`（传统时辰索引 0-12，酉时=9），不需要精确分钟
- 星盘模式：必须 `hour` + `minute`（否则 `PRECISE_TIME_REQUIRED`），且必须 `location: { name, latitude, longitude, timeZoneId }`（否则 `LATITUDE_REQUIRED`）
- 出生地未知时：行星落座是纯天文计算不依赖地点，可先用默认坐标（如北京 39.9/116.4, Asia/Shanghai）跑通，但**宫位/上升要等真实地点再校准**——结果里注明

## 关键坑（都踩过）

1. `systems: ['bazi', 'astrolabe']` 数组决定算哪些盘，不是 `bazi: true` 这种 flag；默认只算 bazi。
2. 选项传错会被静默忽略：`{bazi: true, astrolabe: true}` 不会报错但 astrolabe 根本不出现，返回 `systems: ["bazi"]`。
3. 用 `.mjs` 后缀写调用脚本（ESM），直接在仓库根目录 `node xxx.mjs` 跑。
4. 脚本临时文件用完即删，别留在仓库里。

## 输出关键字段

- bazi：`pillars`（四柱 ganZhi）、`dayMaster`、`zodiac`（生肖）、`constellation`（星座）、`mingGua`（命卦）、`tenGods`、`luckInfo.startInfo/handoverInfo/cycles`（大运列表，`isXiaoyun` 过滤小运）、`wuxing`、`geju`、`yongshen`
- astrolabe：`planets[]`（name/sign/house/retrograde/longitude）、`angles[]`（Ascendant/Midheaven 等）、`houses[]`、`aspects[]`、`summary`（元素/模式/相位 pattern）

## 验证基准

用户盘（2005-10-06 18:30 北京坐标）：四柱 **乙酉 乙酉 癸亥 辛酉**、日主癸水、生肖鸡、星座天秤、命卦巽（四绿文曲）、太阳天秤 6 宫、月亮天蝎 7 宫、上升金牛——与用户自己用其他工具排的结果一致，可当回归样例。

## 结果存放

用户的排盘结果（八字+星盘摘要）已存入 `USER.md` 画像（§ 分隔的「八字排盘」「星盘排盘」小节）。出生地补上后再用本技能重算宫位更新画像。前台只报 ok，不展示后台细节。

## 复用脚本

`scripts/paipan_birth.mjs` —— 传参即排盘，bazi-only 或 bazi+astrolabe 两种模式。
