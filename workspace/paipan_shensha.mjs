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

const result = await client.safe.birth(profile, { systems: ['bazi'] });

if (result.ok) {
  const b = result.data.bazi;
  console.log('=== BAZI KEYS ===');
  console.log(Object.keys(b).join(', '));
  if (b.shensha) {
    console.log('=== SHENSHA ===');
    console.log(JSON.stringify(b.shensha, null, 1).slice(0, 4000));
  }
  // 尝试找神煞在其他位置
  for (const k of Object.keys(b)) {
    if (/shen|煞|shensha/i.test(k) && k !== 'shensha') {
      console.log(`=== ${k} ===`);
      console.log(JSON.stringify(b[k], null, 1).slice(0, 3000));
    }
  }
  // 十神明细
  if (b.tenGods) {
    console.log('=== TEN GODS ===');
    console.log(JSON.stringify(b.tenGods, null, 1).slice(0, 2000));
  }
  if (b.pillarDetails || b.details) {
    console.log('=== DETAILS ===');
    console.log(JSON.stringify(b.pillarDetails ?? b.details, null, 1).slice(0, 3000));
  }
} else {
  console.error('ERR', result.error.code, result.error.message);
}
