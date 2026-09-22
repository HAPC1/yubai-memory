#!/usr/bin/env node
/**
 * 排盘 CLI（mingyu-core）
 * 用法：
 *   八字模式:   node paipan_birth.mjs <gender> <year> <month> <day> <timeIndex>
 *   星盘模式:   node paipan_birth.mjs <gender> <year> <month> <day> <hour> <minute> <lat> <lon> [locName]
 * 例：
 *   node paipan_birth.mjs male 2005 10 6 9
 *   node paipan_birth.mjs male 2005 10 6 18 30 39.9 116.4 北京
 *
 * 注意：须先在 mingyu_new 仓库根目录运行（依赖 mingyu-core 本地包，且已 pnpm --filter mingyu-core build）
 */
import { createMingyuClient } from 'mingyu-core/client';

const [gender, y, m, d, ...rest] = process.argv.slice(2);
if (!gender || !y || !m || !d) {
  console.error('用法: node paipan_birth.mjs <gender> <year> <month> <day> <timeIndex|hour> [minute lat lon name]');
  process.exit(1);
}

const profile = {
  gender, calendarType: 'solar',
  year: +y, month: +m, day: +d,
};

let systems = ['bazi'];
if (rest.length >= 1 && rest.length < 5) {
  profile.timeIndex = +rest[0];           // 八字：传统时辰索引
} else if (rest.length >= 5) {
  profile.hour = +rest[0];                // 星盘：精确时分 + 经纬度
  profile.minute = +rest[1];
  profile.location = {
    name: rest[4] ?? '未知地点',
    latitude: +rest[2],
    longitude: +rest[3],
    timeZoneId: 'Asia/Shanghai',
  };
  systems = ['bazi', 'astrolabe'];
} else {
  console.error('参数不完整：给 timeIndex（八字）或 hour minute lat lon name（星盘）。');
  process.exit(1);
}

const client = createMingyuClient();
const result = await client.safe.birth(profile, { systems });

if (!result.ok) {
  console.error('ERR', result.error.code, result.error.message);
  process.exit(2);
}

const d2 = result.data;
const p = d2.bazi?.pillars;
if (p) {
  console.log('四柱:', [p.year.ganZhi, p.month.ganZhi, p.day.ganZhi, p.hour.ganZhi].join(' '));
  console.log('日主:', d2.bazi.dayMaster.gan, d2.bazi.dayMaster.element, d2.bazi.dayMaster.yinYang);
  console.log('生肖:', d2.bazi.zodiac, '星座:', d2.bazi.constellation);
  console.log('命卦:', JSON.stringify(d2.bazi.mingGua));
  console.log('十神:', JSON.stringify(d2.bazi.tenGods));
  const dayuns = (d2.bazi.luckInfo?.cycles ?? []).filter(c => !c.isXiaoyun);
  if (dayuns.length) console.log('大运:', dayuns.map(c => `${c.age}岁 ${c.ganZhi}`).join(', '));
}

const a = d2.astrolabe;
if (a) {
  console.log('--- 行星 ---');
  for (const pl of a.planets) {
    console.log(`${pl.name}: ${pl.sign} ${pl.house ? '第' + pl.house + '宫' : ''}${pl.retrograde ? ' 逆行' : ''}`);
  }
  console.log('--- 四轴 ---');
  for (const ang of a.angles) console.log(`${ang.name}: ${ang.sign}`);
  console.log('--- 相位 ---');
  for (const asp of a.aspects?.slice?.(0, 12) ?? []) {
    console.log(`${asp.body1} ${asp.type} ${asp.body2} (偏差${asp.orb}°)`);
  }
  console.log('--- 摘要 ---');
  console.log('元素:', JSON.stringify(a.summary?.elements));
  console.log('模式:', JSON.stringify(a.summary?.patterns));
}
