---
name: mingyu-paipan
description: "排盘/八字/星盘/神煞/大运/合婚时用 mingyu 本地算法包实算。"
version: 1.0.0
author: 余白
license: MIT
platforms: [windows, linux, macos]
metadata:
  hermes:
    tags: [paipan, bazi, astrolabe, mingyu, metaphysics, zodiac]
---

# mingyu 本地排盘（mingyu-paipan）

用开源项目 [Brhiza/mingyu](https://github.com/Brhiza/mingyu)（命语）的本地算法包 `mingyu-core` 做确定性排盘：八字、西洋星盘、紫微、神煞、大运流年、合婚、占卜。AI 只负责解读，排盘本身由代码实算，结果可信、可复现。

## 环境与安装

- 本地仓库：`D:\hermers\hermes_portable\.hermes\workspace\mingyu_new`（clone 自 github）
- 安装步骤（一次性）：
  ```bash
  cd <workspace>/mingyu_new
  pnpm install          # 无 pnpm 时先 npm install -g pnpm
  pnpm --filter mingyu-core build   # 必须！dist 未构建前 import 会报 MODULE_NOT_FOUND
  ```
- 紫微斗数需要额外 peer 依赖：`pnpm add iztro`
- 仓库有公开 API（https://aov.cc/api/v1）可作免安装备选，但本地包无网络依赖、输出更全。

## 调用方式（Node ESM）

```js
import { createMingyuClient } from 'mingyu-core/client';

const client = createMingyuClient();
const result = await client.safe.birth(profile, { systems: ['bazi', 'astrolabe'] });
```

- 必须在 `mingyu_new/` 目录（或 workspace 根，node 能解析到 workspace 的 node_modules）下运行脚本。
- `safe.` 前缀返回 `{ ok, data | error }`，错误带结构化 `error.code` / `error.diagnostics`，比异常流程好调试。
- `systems` 数组控制算哪些盘，默认只算 `['bazi']`——要星盘必须显式传 `['bazi','astrolabe']`。

## BirthProfile 结构

```js
const profile = {
  gender: 'male',            // 星盘要求显式性别（male/female），unspecified 会报 GENDER_REQUIRED
  calendarType: 'solar',     // 'solar' 公历 / 'lunar' 农历
  year: 2005, month: 10, day: 6,
  hour: 18, minute: 30,      // 星盘必须给精确分钟；只算八字可用 timeIndex 替代
  timeIndex: 9,              // 传统时辰索引 0-12（9=酉时17-19点）；与 hour/minute 二选一
  location: {                // 星盘必需：经纬度 + IANA 时区
    name: '赤峰市松山区', latitude: 42.28, longitude: 118.93,
    timeZoneId: 'Asia/Shanghai',
  },
};
```

## 输出结构速查

- `data.bazi`：`pillars`(四柱 ganZhi) / `dayMaster`(日主五行阴阳) / `zodiac` / `constellation` / `mingGua`(命卦) / `luckInfo`(起运+大运 cycles，isXiaoyun=false 为大运) / `tenGods`(十神) / `hiddenStems`+`hiddenTenGods`(藏干) / `shensha`(神煞，按 year/month/day/hour 分列) / `kongWang` / `wuxingStrength` / `nayin` / `lifeStages` / `analysis`
- `data.astrolabe`：`planets`[{name,sign,longitude,house,retrograde}] / `angles`(Ascendant/Midheaven/Descendant/Imum Coeli，name+sign+longitude) / `houses` / `aspects`[{body1,body2,type,symbol,actualAngle,closeness}] / `summary`{elements,modalities,retrograde,patterns} / `birth` / `solarIllumination`
- 行星落座是纯天文计算，与出生地无关；**宫位/上升随经纬度变化**——用户给了真实出生地后必须重排宫位。

## 常见错误码

| code | 原因 | 修法 |
|---|---|---|
| `PRECISE_TIME_REQUIRED` | 星盘不接受时辰代表值 | 给 hour+minute |
| `LATITUDE_REQUIRED` | 星盘缺出生地 | 给 location.latitude/longitude |
| `GENDER_REQUIRED` | gender 为 unspecified | 明确 male/female |
| `LOCATION_REQUIRED_FOR_TRUE_SOLAR_TIME` | 真太阳时缺地点 | 给 location |
| `IZTRO_DEPENDENCY_REQUIRED` | 紫微缺依赖 | pnpm add iztro |

## 陷阱

- **忘了 build**：import 报 `ERR_MODULE_NOT_FOUND ... dist/client/index.js`——先 `pnpm --filter mingyu-core build`。
- **systems 没传 astrolabe**：返回里没有 `astrolabe` 字段，不是报错，注意核对。
- **临时脚本别放仓库根目录**：项目 ESLint（tsconfig 限定）会报 "file not found by project service"，那不是代码错误；临时脚本放 workspace 目录外。
- 八字四柱、大运可全量输出；神煞在 `bazi.shensha` 里，按年/月/日/时四柱分列。
- 综合解读报告建议存 `workspace/yubai_reports/`，用户核心命盘数据同步写入 `USER.md` 画像。

## 支持文件

- `references/user-chart-2005-10-06.md` — 已实算的用户命盘数据（八字/大运/神煞/星盘/相位），复盘直接用
- `scripts/paipan_birth.mjs` — 通用排盘脚本模板（八字+星盘摘要输出）

*命理结果仅供参考与自我审视，不构成决策依据。*
