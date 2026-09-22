// 通用排盘脚本模板：八字 + 西洋星盘摘要输出
// 用法（在 mingyu_new 目录或 workspace 根运行）：
//   node paipan_birth.mjs 2005 10 6 18 30 42.28 118.93 赤峰市松山区 male
// 参数：year month day hour minute latitude longitude locationName gender
import { createMingyuClient } from 'mingyu-core/client';

const [y, mo, d, h, mi, lat, lon, locName, gender = 'male'] = process.argv.slice(2);
if (!y || !mo || !d) {
  console.error('用法: node paipan_birth.mjs <年> <月> <日> [时] [分] [纬度] [经度] [地点] [性别]');
  process.exit(1);
}

const client = createMingyuClient();
const hasPreciseTime = h && mi !== undefined && lat && lon;

const profile = {
  gender,
  calendarType: 'solar',
  year: Number(y),
  month: Number(mo),
  day: Number(d),
  ...(hasPreciseTime
    ? {
        hour: Number(h),
        minute: Number(mi),
        location: { name: locName ?? '未知', latitude: Number(lat), longitude: Number(lon), timeZoneId: 'Asia/Shanghai' },
      }
    : { timeIndex: 9 }), // 无精确时间时退化为酉时（按需改）
};

const result = await client.safe.birth(profile, {
  systems: ['bazi', ...(hasPreciseTime ? ['astrolabe'] : [])],
});

if (!result.ok) {
  console.error('ERR', result.error.code, result.error.message);
  console.error(JSON.stringify(result.error.diagnostics ?? null, null, 1));
  process.exit(1);
}

const b = result.data.bazi;
console.log('### 八字');
console.log('四柱:', [b.pillars.year, b.pillars.month, b.pillars.day, b.pillars.hour].map(p => p.ganZhi).join(' '));
console.log('日主:', b.dayMaster.gan, b.dayMaster.element, b.dayMaster.yinYang, '| 生肖:', b.zodiac, '| 星座:', b.constellation);
console.log('命卦:', JSON.stringify(b.mingGua));
console.log('十神:', JSON.stringify(b.tenGods));
if (b.shensha) console.log('神煞:', JSON.stringify(b.shensha, null, 1));
if (b.luckInfo) {
  console.log('起运:', b.luckInfo.startInfo);
  const dayuns = (b.luckInfo.cycles ?? []).filter(c => !c.isXiaoyun);
  if (dayuns.length) console.log('大运:', dayuns.map(c => `${c.age}岁 ${c.ganZhi}`).join(', '));
}

const a = result.data.astrolabe;
if (a) {
  console.log('\n### 星盘');
  for (const pl of a.planets) console.log(`${pl.name}: ${pl.sign}${pl.longitude?.toFixed ? ' ' + Math.floor(pl.longitude % 30) + '°' : ''}${pl.retrograde ? ' 逆' : ''}${pl.house ? ` (${pl.house}宫)` : ''}`);
  for (const ag of a.angles) console.log(`${ag.name}: ${ag.sign} ${ag.longitude?.toFixed ? (ag.longitude % 30).toFixed(1) + '°' : ''}`);
  if (a.summary) console.log('格局:', JSON.stringify(a.summary.patterns ?? a.summary));
}
