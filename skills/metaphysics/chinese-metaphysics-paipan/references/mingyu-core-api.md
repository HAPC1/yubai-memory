# mingyu-core API 字段速查（实测于 2026-08-20）

来源：本会话实跑 `paipan_final.mjs` 验证过的输出结构。

## safe.birth() 返回结构

```
{ profile, normalized, systems, inputs, bazi?, astrolabe?, ziwei?, qizheng? }
```

## 八字 (bazi)

- `pillars`: {year, month, day, hour} 各含 {gan, zhi, ganZhi}
- `dayMaster`: {gan, element, yinYang}（如 癸/水/阴）
- `zodiac`（生肖）、`constellation`（星座）
- `mingGua`: {number, gua, star, element, eastWest}（命卦，如 4/巽/四绿文曲/木/东四命）
- `luckInfo`:
  - `startInfo`（起运描述，如"出生后 9 年 7 月…起运"）
  - `handoverInfo`（交运描述）
  - `cycles[]`: 大运流，{age, year, ganZhi, isXiaoyun, type, startSolarTime, endSolarTime, years[]}
    - 过滤 `!isXiaoyun` 得大运序列
- `tenGods`: {year, month, day, hour}（十神）
- `pillarRelations`: {fuxin[], fanyin[], xingChong[]}（伏吟/反吟/刑冲）
- 用户四柱实况：乙酉 乙酉 癸亥 辛酉（金白水清、印绶重重）；大运自 2015-05-22 起 10 年一换：甲申→癸未→壬午→辛巳→庚辰→己卯→戊寅→丁丑→丙子→乙亥

## 西洋星盘 (astrolabe)

- `planets[]`: {name, sign, longitude, house, retrograde}（含 Sun/Moon/Mercury/Venus/Mars/Jupiter/Saturn/Uranus/Neptune/Pluto 及小行星/虚点）
- `angles[]`: {name, sign, longitude}（Ascendant/Midheaven/Descendant/Imum Coeli）
- `houses[]`: {name, label, longitude, sign, degree, minute, formatted}
- `aspects[]`: {body1, body2, type, symbol, exactAngle, actualAngle, orb, allowedOrb, closeness, applying}
- `summary`: {elements{火/土/风/水: 行星名数组}, modalities{开创/固定/变动}, retrograde[], patterns[]}
  - patterns 例：Mystic Rectangle / T-Square
- 用户实况：日天秤13°6宫、月天蝎18°7宫、水天秤26°6宫、金天蝎28°7宫、火金牛23°逆1宫；升金牛6°51′、天顶摩羯19°58′；火/天/海三逆行；Mystic Rectangle + T-Square

## 错误码（safe 方法返回结构化错误，不抛异常）

| code | 触发 |
|---|---|
| PRECISE_TIME_REQUIRED | 星盘用 timeIndex 代替精确时分 |
| LATITUDE_REQUIRED | 星盘缺 location.latitude |
| GENDER_REQUIRED | 星盘 gender 为 unspecified |

## 输入 profile 字段

gender('male'/'female'), calendarType('solar'/'lunar'), year, month, day,
hour+minute（精确模式）或 timeIndex 0-12（时辰模式，酉时=9）,
location {name, latitude, longitude, timeZoneId}
