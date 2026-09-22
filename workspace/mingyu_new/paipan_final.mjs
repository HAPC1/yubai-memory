import { createMingyuClient } from 'mingyu-core/client';

const client = createMingyuClient();

const profile = {
  gender: 'male',
  calendarType: 'solar',
  year: 2005,
  month: 10,
  day: 6,
  hour: 18,
  minute: 30,
  location: {
    name: '赤峰市松山区',
    latitude: 42.28,
    longitude: 118.93,
    timeZoneId: 'Asia/Shanghai',
  },
};

const result = await client.safe.birth(profile, {
  systems: ['bazi', 'astrolabe'],
});

if (result.ok) {
  const d = result.data;

  console.log('### BAZI SUMMARY ###');
  const b = d.bazi;
  const p = b.pillars;
  const fourPillars = `${p.year.ganZhi} ${p.month.ganZhi} ${p.day.ganZhi} ${p.hour.ganZhi}`;
  console.log('四柱:', fourPillars);
  console.log('日主:', b.dayMaster.gan, b.dayMaster.element, b.dayMaster.yinYang);
  console.log('生肖:', b.zodiac, '星座:', b.constellation);
  console.log('命卦:', JSON.stringify(b.mingGua));
  console.log('起运:', b.luckInfo?.startInfo);
  console.log('交运:', b.luckInfo?.handoverInfo);
  if (b.luckInfo?.cycles) {
    const dayuns = b.luckInfo.cycles.filter(c => !c.isXiaoyun);
    console.log('大运:', dayuns.map(c => `${c.age}岁 ${c.ganZhi}`).join(', '));
  }
  if (b.tenGods) console.log('十神:', JSON.stringify(b.tenGods, null, 1).slice(0, 800));
  if (b.geju) console.log('格局:', JSON.stringify(b.geju, null, 1).slice(0, 500));
  if (b.yongshen) console.log('用神:', JSON.stringify(b.yongshen, null, 1).slice(0, 500));
  if (b.wuxing) console.log('五行:', JSON.stringify(b.wuxing, null, 1).slice(0, 600));

  console.log('\n### ASTROLABE SUMMARY ###');
  const a = d.astrolabe;
  if (a.planets) {
    console.log('PLANETS:');
    for (const pl of a.planets) {
      const out = {
        name: pl.name,
        sign: pl.sign ?? pl.signName ?? pl.zodiac,
        longitude: pl.longitude,
        house: pl.house,
        retrograde: pl.retrograde,
      };
      console.log(JSON.stringify(out));
    }
  }
  if (a.angles) {
    console.log('ANGLES:');
    for (const ang of a.angles) {
      console.log(JSON.stringify({ name: ang.name, sign: ang.sign ?? ang.signName, longitude: ang.longitude }));
    }
  }
  if (a.houses) {
    console.log('HOUSES:', JSON.stringify(a.houses).slice(0, 800));
  }
  if (a.aspects) {
    console.log('ASPECTS:', JSON.stringify(a.aspects).slice(0, 800));
  }
  console.log('SUMMARY:', JSON.stringify(a.summary, null, 1).slice(0, 1000));
} else {
  console.error('ERR', result.error.code, result.error.message);
}
