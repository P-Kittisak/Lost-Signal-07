import { expect, test } from '@playwright/test';
import { answer, begin, button, go, inRoom, read, snap, state, walk, watch } from './helpers';

const ONE = { chapter: 1, flags: { power: 'scan', codeSolved: true, file: 'lied', valvesSolved: true, knock: 'answer', last: 'go', trust: -1 }, items: ['card'], evidence: ['band', 'card', 'log', 'graph', 'file', 'gauge', 'body'], done: ['intro', 'h3', 'h4', 'h5', 'answer', 'body', 'life-hello', 'file-ask', 'met-mnemos', 'lit'], stability: 45 };
const TWO = { ...ONE, chapter: 2, room: 'hall', x: 792 };
const THREE = { ...ONE, chapter: 3, room: 'hall', x: 846, reality: 90, flags: { ...ONE.flags, open1: true, open2: true, open3: true, open4: 'ask', open5: true, msg: 'trust', after5: 'ask', trust: 1 }, items: ['card', 'card1', 'card2', 'card3'], done: [...ONE.done, 'galley-in', 'c2-start', 'h8', 'message', 'h9', 'h10', 'h12', 'air-warn'] };
const FOUR = { ...THREE, chapter: 4, room: 'reactor', x: 620, reality: 75, flags: { ...THREE.flags, orderSolved: true, rodsSolved: true, m07: 'air', dom: 'sorry', 'mem-tham': true, 'mem-ilse': true, 'mem-noor': true, 'mem-sora': true, 'mem-dom': true }, done: [...THREE.done, 'c3-start', 'lab-in', 'h13', 'reactor-in', 'h14', 'saw-glass'] };
const FIVE = { ...FOUR, chapter: 5, room: 'command', x: 62, reality: 50, flags: { ...FOUR.flags, lampsSolved: true, tank: 'leave', coreLog: true }, items: [...THREE.items, 'key'], done: [...FOUR.done, 'c4-start', 'tunnel-in', 'printer-in', 'h15', 'saw-tham', 'deck-in', 'h16'] };
const LAST = { ...FIVE, x: 400, flags: { ...FIVE.flags, waveSolved: true, who: 'new' }, done: [...FIVE.done, 'c5-start', 'h17', 'bay-in'], evidence: [...ONE.evidence, 'dontcome'] };


test('chapter 2: the hall, the galley and five cabins', async ({ page }) => {
  test.setTimeout(170_000); const errors = watch(page); await begin(page, TWO);
  await page.waitForTimeout(400); await snap(page, 'c2-01-hall'); await read(page);
  await go(page, 'other', 800); await page.waitForTimeout(450); await snap(page, 'c2-02-ask'); await answer(page, 'เขาเป็นใคร'); await answer(page, 'พอแล้ว');
  await go(page, 'galleyDoor', 1082); await inRoom(page, 'galley'); await read(page); await snap(page, 'c2-03-galley');
  // puzzle 4: a wrong table first, then the right one
  await go(page, 'table', 330); await read(page); await button(page, 'แก้วของอิลเซอ').click(); await snap(page, 'c2-04-seats');
  await button(page, /^ที่นั่ง 2/).click();
  for (const [who, n] of [['นูร์', 1], ['โซรา', 3], ['ธาม', 4], ['โดมินิก', 5]] as const) { await button(page, `แก้วของ${who}`).click(); await button(page, new RegExp(`^ที่นั่ง ${n}`)).click(); }
  await button(page, 'นั่งลง').click(); await expect(page.locator('.status.bad')).toBeVisible(); await snap(page, 'c2-05-seats-wrong');
  await button(page, /^ที่นั่ง 1/).click(); await button(page, /^ที่นั่ง 2/).click(); await button(page, 'แก้วของอิลเซอ').click(); await button(page, /^ที่นั่ง 1/).click();
  await button(page, 'นั่งลง').click(); await read(page, 'h7.full'); await page.waitForTimeout(500); await snap(page, 'c2-06-full'); await read(page);
  await go(page, 'galleyBack', 48); await inRoom(page, 'hall'); await go(page, 'door1', 168); await read(page); await inRoom(page, 'room1'); await read(page); await snap(page, 'c2-07-room1');
  await go(page, 'ilse', 230); await read(page); await go(page, 'captainLog', 380); await read(page);
  await go(page, 'room1Back', 48); await inRoom(page, 'hall'); await read(page); expect((await state(page)).done).toContain('h8');
  await go(page, 'galleyDoor', 1082); await inRoom(page, 'galley');
  await go(page, 'pills', 508); await read(page); for (const c of ['ธาม 8', 'นูร์ 5']) await button(page, new RegExp(c)).click(); await button(page, 'นี่คือถาดของคืนนั้น').click(); await expect(page.locator('.status.bad')).toBeVisible(); await snap(page, 'c2-08-doses');
  await button(page, /ธาม 8/).click(); for (const c of ['อิลเซอ 6', 'โซรา 4']) await button(page, new RegExp(c)).click(); await button(page, 'นี่คือถาดของคืนนั้น').click(); await read(page);
  await go(page, 'headset', 604); await read(page); await button(page, 'หลอดไฟ').click(); await page.waitForTimeout(700); await snap(page, 'c2-09-bands');
  await button(page, 'ฟังสิ่งที่เหลือ').click(); await expect(page.locator('.status.bad')).toBeVisible();
  for (const n of [1, 2, 3, 6]) await button(page, new RegExp(`^ช่อง ${n},`)).click(); await button(page, 'ฟังสิ่งที่เหลือ').click(); await read(page);
  await go(page, 'galleyBack', 48); await inRoom(page, 'hall'); await go(page, 'door2', 298); await read(page); await inRoom(page, 'room2'); await snap(page, 'c2-10-room2');
  await go(page, 'mirror', 262); await read(page); await go(page, 'noor', 380); await read(page); await go(page, 'room2Back', 48); await inRoom(page, 'hall');
  await go(page, 'door3', 428); await read(page); await inRoom(page, 'room3'); await read(page); await page.waitForTimeout(300); await snap(page, 'c2-11-room3');
  await go(page, 'days', 158); await read(page); await go(page, 'sora', 384); await read(page); await go(page, 'room3Back', 48); await inRoom(page, 'hall'); await read(page, 'message.choice');
  await answer(page, '"เชื่อ EVA เถอะ"');
  await go(page, 'door4', 558); await read(page); await answer(page, 'ลัดวงจรเปิดเอง'); await inRoom(page, 'room4'); await walk(page, 'KeyD', (s) => s.done.includes('room4-in')); await read(page); await snap(page, 'c2-12-room4-dark');
  await go(page, 'photo', 186); await read(page); await go(page, 'writing', 306); await read(page); await go(page, 'room4Back', 48); await inRoom(page, 'hall');
  await go(page, 'door5', 846); await read(page); const hold = page.locator('.holdbtn'); await hold.dispatchEvent('pointerdown', { pointerId: 1 }).catch(() => {}); await hold.focus(); await page.keyboard.down('Enter'); await page.waitForTimeout(1900); await snap(page, 'c2-13-palm'); await expect.poll(async () => (await state(page)).flags.open5, { timeout: 9000 }).toBe(true); await page.keyboard.up('Enter');
  await read(page, 'h12.back'); await snap(page, 'c2-14-room5'); await read(page, 'after5.choice'); await answer(page, '"แล้วเธอหมายความว่ายังไง"');
  await expect.poll(async () => { const s = await state(page); return `${s.chapter} ${s.room}`; }, { timeout: 15_000 }).toBe('3 hall');
  const s = await state(page); expect(s.items).toEqual(expect.arrayContaining(['card1', 'card2', 'card3'])); expect(s.flags).toMatchObject({ msg: 'trust', after5: 'ask', open4: 'bypass' });
  await page.keyboard.press('Tab'); await page.waitForTimeout(200); await snap(page, 'c2-15-bag');
  expect(errors).toEqual([]);
});

test('the air in the sealed room runs out, and nothing is lost', async ({ page }) => {
  const errors = watch(page); await begin(page, { ...TWO, flags: { ...ONE.flags, open1: true, open3: true, msg: 'trust' }, items: ['card', 'card1'], done: [...ONE.done, 'galley-in', 'c2-start', 'h8', 'air-warn', 'h10'], room: 'room3', x: 120 }, 20);
  await page.waitForTimeout(400); const air = async () => page.evaluate(() => (window as any).__ls.state().air as number); // eslint-disable-line
  const a = await air(); await page.waitForTimeout(1500); expect(await air()).toBeLessThan(a);
  await page.keyboard.press('Escape'); await page.waitForTimeout(150); const b = await air(); await page.waitForTimeout(900); expect(await air()).toBe(b); await page.keyboard.press('Escape');
  await page.evaluate(() => (window as any).__ls.air(9)); await page.waitForTimeout(1200); await snap(page, 'c2-20-air'); // eslint-disable-line
  await expect.poll(async () => (await state(page)).cycle, { timeout: 30_000 }).toBe(108);
  await read(page); await inRoom(page, 'hall'); await read(page); expect(await state(page)).toMatchObject({ cycle: 108, born: 107, items: ['card', 'card1'] });
  expect(errors).toEqual([]);
});

test('chapter 3: five chairs, the order of the night and the reactor', async ({ page }) => {
  test.setTimeout(170_000); const errors = watch(page); await begin(page, THREE); await read(page);
  await go(page, 'galleyDoor', 1082); await inRoom(page, 'galley'); await go(page, 'labDoor', 712); await inRoom(page, 'lab'); await read(page); await walk(page, 'KeyD', (s) => s.done.includes('lab-in')); await read(page); await snap(page, 'c3-01-lab');
  const sit = async (id: string, x: number, room: string) => { await go(page, `chair-${id}`, x); await read(page); await answer(page, 'นั่งลง'); await inRoom(page, room); await page.waitForTimeout(500); await read(page); };
  await sit('tham', 474, 'memTham'); await snap(page, 'c3-02-tham'); await go(page, 'barDown', 846); await read(page);
  await page.locator('.holdbtn').focus(); await page.keyboard.down('Enter'); await page.waitForTimeout(1500); await snap(page, 'c3-03-bar'); await expect.poll(async () => (await state(page)).wait?.t, { timeout: 9000 }).not.toBe('puzzle'); await page.keyboard.up('Enter'); await read(page); await inRoom(page, 'lab'); await read(page);
  await sit('ilse', 222, 'memIlse'); await snap(page, 'c3-04-ilse'); for (const [id, x] of [['dom', 388], ['sora', 350], ['tham', 318], ['noor', 285]] as const) { await go(page, `vote-${id}`, x); await read(page); } await inRoom(page, 'lab'); await read(page);
  await sit('noor', 306, 'memNoor'); await snap(page, 'c3-05-noor'); await go(page, 'cup-ilse', 168); await read(page); await go(page, 'cup-sora', 428); await read(page); await go(page, 'cup-noor', 298); await read(page); await inRoom(page, 'lab'); await read(page);
  await sit('sora', 390, 'memSora'); await snap(page, 'c3-06-sora'); await go(page, 'soraListen', 268); await read(page); await inRoom(page, 'lab'); await read(page);
  await sit('dom', 558, 'memDom'); await snap(page, 'c3-07-dom'); for (let i = 0; i < 3; i++) { await go(page, 'domDoor', 84); await read(page); if (i === 1) await snap(page, 'c3-08-dim'); }
  await read(page, 'dom.choice'); await answer(page, 'ขอโทษโดมินิก');
  await go(page, 'core', 636); await read(page); await button(page, 'ถามทุกคน').click(); await expect(page.locator('.status.bad')).toBeVisible(); await snap(page, 'c3-09-order');
  const want = ['เตาปฏิกรณ์ดับ', 'โหวตที่โต๊ะอาหาร', 'นูร์แจกยา', 'ธามล็อกห้อง 5', 'เปิด MNEMOS เต็มกำลัง', 'เสียงเคาะหยุด'];
  for (let i = 0; i < 6; i++) for (let n = 0; n < 6; n++) { const now = await page.locator('.order li span').allTextContents(); if (now.indexOf(want[i]) <= i) break; await button(page, `เลื่อน ${want[i]} ขึ้น`).click(); }
  await button(page, 'ถามทุกคน').click(); await read(page);
  await go(page, 'reactorDoor', 720); await inRoom(page, 'reactor'); await walk(page, 'KeyD', (s) => s.done.includes('reactor-in')); await read(page); await snap(page, 'c3-10-reactor');
  await go(page, 'glass', 350); await read(page); await go(page, 'rods', 566); await read(page);
  const set = async (levels: number[]) => { for (let i = 0; i < 5; i++) for (let n = 0; n < levels[i]; n++) await button(page, new RegExp(`^แท่งที่ ${i + 1} .*▲`)).click(); };
  await set([2, 4, 0, 3, 1]); await snap(page, 'c3-11-rods'); await button(page, 'เดินเตา').click(); await expect(page.locator('.status.bad')).toBeVisible();
  await set([1, 3, 0, 4, 2]); await button(page, 'เดินเตา').click(); await read(page, 'air.choice'); await answer(page, 'ย้ายไปให้ระบบอากาศ');
  await read(page, 'h14.five'); await page.waitForTimeout(600); await snap(page, 'c3-12-mirror'); await read(page);
  await expect.poll(async () => { const s = await state(page); return `${s.chapter} ${s.room}`; }, { timeout: 15_000 }).toBe('4 reactor'); expect((await state(page)).flags.dom).toBe('sorry');
  expect(errors).toEqual([]);
});

test('chapter 4: the arm, the drawers and the other ship', async ({ page }) => {
  test.setTimeout(170_000); const errors = watch(page); await begin(page, { ...FOUR, flags: { ...FOUR.flags, trust: 1, carried: 0 } }, 4); await read(page);
  await go(page, 'tunnelDoor', 720); await inRoom(page, 'tunnel'); await read(page); await page.waitForTimeout(500); await snap(page, 'c4-01-tunnel');
  // walks straight on until it is carried back, then waits in the first alcove
  await walk(page, 'KeyD', (s) => Number(s.flags.carried) >= 1); await read(page); await inRoom(page, 'tunnel'); await read(page); expect((await state(page)).x).toBeLessThan(140);
  const arm = () => page.evaluate(() => (window as any).__ls.arm() as { x: number; dir: number }); // eslint-disable-line
  await expect.poll(async () => { const p = await arm(); return p.dir > 0 && p.x > 420; }, { timeout: 15_000, intervals: [60] }).toBe(true);
  for (const [i, stop] of [330, 620, 910, 1180, 1262].entries()) {
    // sets off when the arm has gone past on its way back
    if (i) await expect.poll(async () => { const p = await arm(); return p.dir < 0 && p.x < (await state(page)).x - 45; }, { timeout: 15_000, intervals: [60] }).toBe(true);
    await walk(page, 'KeyD', (s) => s.x >= stop - 10); if (i === 1) { await page.waitForTimeout(250); await snap(page, 'c4-02-alcove'); }
  }
  expect((await state(page)).flags.carried).toBe(1); await go(page, 'printerDoor', 1292);
  await inRoom(page, 'printer'); await walk(page, 'KeyD', (s) => s.done.includes('printer-in')); await read(page); await snap(page, 'c4-03-printer'); await walk(page, 'KeyD', (s) => s.done.includes('h15')); await read(page);
  await go(page, 'tank', 516); await read(page); await answer(page, 'อัดข้อความวางไว้ข้างแท็งก์'); await snap(page, 'c4-04-tank');
  await go(page, 'realTham', 650); await read(page, 'tham.hand'); await snap(page, 'c4-05-tham'); await read(page); await go(page, 'coreLog', 790); await read(page);
  await go(page, 'drawers', 290); await read(page); await button(page, /กระเป๋าร่าง 94/).click(); await expect(page.locator('.status.bad')).toBeVisible(); await snap(page, 'c4-06-bodies'); await button(page, /กระเป๋าร่าง 31/).click(); await read(page);
  await go(page, 'deckDoor', 912); await inRoom(page, 'deck'); await walk(page, 'KeyD', (s) => s.done.includes('deck-in')); await read(page); await snap(page, 'c4-07-deck');
  await go(page, 'wave', 262); await read(page); await go(page, 'lampDesk', 440); await read(page);
  const send = async (list: string[]) => { for (const n of list) await button(page, n).click(); await button(page, 'ส่ง').click(); };
  await send(['สามเหลี่ยม', 'สี่เหลี่ยม', 'สี่เหลี่ยม', 'ข้าวหลามตัด', 'วงกลม']); await expect(page.locator('.status.bad')).toBeVisible({ timeout: 8000 }); await snap(page, 'c4-08-lamps');
  await send(['วงกลม', 'ข้าวหลามตัด', 'สี่เหลี่ยม', 'สี่เหลี่ยม', 'สามเหลี่ยม']); await read(page, 'lamps.out'); await page.waitForTimeout(500); await snap(page, 'c4-09-dark'); await expect.poll(async () => { await read(page); return (await state(page)).room; }, { timeout: 15_000 }).toBe('command');
  expect(await state(page)).toMatchObject({ chapter: 5 }); expect(errors).toEqual([]);
});

test('chapter 5: signal 07', async ({ page }) => {
  test.setTimeout(120_000); const errors = watch(page); await begin(page, FIVE); await page.waitForTimeout(400); await snap(page, 'c5-01-command'); await read(page);
  await go(page, 'count', 256); await read(page); await go(page, 'console', 530); await read(page);
  const lay = async (list: string) => { for (const p of list) await button(page, `ท่อน ${p}`).click(); };
  await lay('ACBDE'); await button(page, 'เล่นย้อนกลับ').click(); await expect(page.locator('.status.bad')).toBeVisible(); await snap(page, 'c5-02-wave'); await button(page, 'เริ่มใหม่').click();
  await lay('ABCDE'); await button(page, 'เล่นไปข้างหน้า').click(); await expect(page.getByText('มา... อย่า')).toBeVisible(); await snap(page, 'c5-03-wave'); await button(page, 'เล่นย้อนกลับ').click();
  await read(page); await answer(page, '"ฉันคือคนใหม่"'); expect((await state(page)).flags).toMatchObject({ waveSolved: true, who: 'new' });
  await go(page, 'bayDoor', 912); await inRoom(page, 'bay'); await walk(page, 'KeyD', (s) => s.done.includes('bay-in')); await read(page); await snap(page, 'c5-04-bay');
  expect(errors).toEqual([]);
});

const ends: [string, string, object, (page: import('@playwright/test').Page) => Promise<unknown>][] = [
  ['acceptance', 'ACCEPTANCE', {}, async (page) => { await go(page, 'console', 530); await read(page); await answer(page, 'ปิด MNEMOS แล้วส่งคำเตือนกลับบ้าน'); }],
  ['awakening', 'AWAKENING', {}, async (page) => { await go(page, 'console', 530); await read(page); await answer(page, 'เปิดความทรงจำทั้งหมด แล้วส่งตัวเองไปกับสัญญาณ'); }],
  ['rescue', 'FALSE RESCUE', { room: 'bay', x: 300 }, async (page) => { await go(page, 'airlock', 366); await read(page); await answer(page, 'เปิดประตู'); }],
  ['observer', 'OBSERVER', {}, async (page) => { await go(page, 'lookout', 770); await read(page); await button(page, 'หันไปมอง').click(); await read(page, 'obs.walk'); await snap(page, 'e-observer-away'); }],
  ['denial', 'DENIAL', { room: 'medbay', x: 500, flags: { ...LAST.flags, who: 'tham' } }, async (page) => { await go(page, 'mnemos', 454); await read(page); await page.locator('.dialog .row .btn').last().click(); await read(page); await button(page, 'เหลือไว้แค่ธาม').click(); await read(page, 'den.coffee'); await page.waitForTimeout(500); await snap(page, 'e-denial-room'); }],
  ['loop', 'THE LOOP', { room: 'medbay', x: 200 }, async (page) => { await go(page, 'bed1', 96); await read(page); await answer(page, 'นอนลง'); }],
];
for (const [id, title, patch, act] of ends) {
  test(`ending: ${title}`, async ({ page }) => {
    const errors = watch(page); await begin(page, { ...LAST, ...patch }); await read(page);
    await act(page); await expect.poll(async () => { await read(page).catch(() => {}); return (await state(page)).screen; }, { timeout: 30_000 }).toBe('end');
    await expect(page.getByRole('heading', { name: title })).toBeVisible(); await page.waitForTimeout(3600); await snap(page, `e-${id}`);
    await button(page, 'กลับเมนูหลัก').click(); await button(page, 'ฉากจบ').click(); await expect(page.locator('.endings .found strong')).toHaveText(title); await page.waitForTimeout(300); if (id === 'observer') await snap(page, 'e-gallery');
    expect(errors).toEqual([]);
  });
}
