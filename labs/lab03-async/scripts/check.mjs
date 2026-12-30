// ตัวตรวจงานของปฏิบัติการที่ 3  —  นิสิตไม่ต้องแก้ไฟล์นี้
//
// ตรวจสามไฟล์แยกกัน ไฟล์ไหนผิดไวยากรณ์จะเสียเฉพาะส่วนของไฟล์นั้น ส่วนอื่นยังตรวจต่อได้
//   ส่วน ก  src/shop.js      เขียนฟังก์ชันที่ต้องรอ        10 ข้อ  1.0 คะแนน
//   ส่วน ข  src/diagnose.js  วินิจฉัยโค้ดที่คนอื่นเขียน     7 ข้อ  0.8 คะแนน
//   ส่วน ค  src/load.js      โหลดรายการงานตอนเปิดแอป      5 ข้อ  0.5 คะแนน
// เทสต์รันทีละข้อ เพราะบางข้อจับเวลา
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { report } from './report.mjs';

async function load(file) {
  const p = resolve(process.cwd(), file);
  try { return { mod: await import(pathToFileURL(p).href) }; }
  catch (e) { return { err: String(e.message).split('\n')[0] }; }
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const isPromise = (v) => !!v && typeof v.then === 'function';
const now = () => performance.now();
async function timed(fn) { const t = now(); const v = await fn(); return { v, ms: now() - t }; }

const api = await import(pathToFileURL(resolve(process.cwd(), 'src/api.js')).href);
const D = 40;                      // ระยะรอต่อหนึ่งหน่วยตอนตรวจ
api.settings.delay = D;

const [mA, mB, mC] = [await load('src/shop.js'), await load('src/diagnose.js'), await load('src/load.js')];
const A = mA.mod || {}, B = mB.mod || {}, C = mC.mod || {};

// ================= ส่วน ก =================
const CASES_A = [
  ['sleep คืน Promise ออกมา ไม่ใช่ undefined',
    async () => { const r = A.sleep(10); if (isPromise(r)) await r; return isPromise(r); }],

  ['sleep รอนานประมาณเท่ากับจำนวนมิลลิวินาทีที่ให้ แล้วจึงสำเร็จ',
    async () => { const { ms } = await timed(() => A.sleep(120)); return ms >= 110 && ms < 400; }],

  ['userName คืนชื่อของผู้ใช้ id ที่ให้',
    async () => (await A.userName(2)) === 'ต้นกล้า' && (await A.userName(5)) === 'น้ำฝน'],

  ['userNameOr คืนชื่อเมื่อพบผู้ใช้',
    async () => (await A.userNameOr(3, 'ไม่มี')) === 'ใบเตย'],

  ['userNameOr คืนค่า fallback เมื่อไม่พบผู้ใช้ โดยไม่ปล่อยให้ error หลุดออกมา',
    async () => (await A.userNameOr(99, 'ไม่มี')) === 'ไม่มี' && (await A.userNameOr(0, '?')) === '?'],

  ['orderTotal รวม price × qty ของทุกคำสั่งซื้อ',
    async () => (await A.orderTotal(1)) === 50 && (await A.orderTotal(4)) === 72],

  ['orderTotal คืน 0 เมื่อผู้ใช้ไม่มีคำสั่งซื้อ',
    async () => (await A.orderTotal(2)) === 0],

  ['namesOf คืนชื่อตามลำดับ id ที่ส่งเข้ามา แม้ผู้ใช้แต่ละคนตอบช้าเร็วไม่เท่ากัน',
    async () => same(await A.namesOf([1, 2, 3]), ['มะลิ', 'ต้นกล้า', 'ใบเตย'])
             && same(await A.namesOf([]), [])],

  ['namesOf ขอข้อมูลทุกคนพร้อมกัน ใช้เวลาไม่นานกว่าคนที่ช้าที่สุดมากนัก',
    async () => { const { v, ms } = await timed(() => A.namesOf([1, 2, 3, 4, 5]));
                  return Array.isArray(v) && v.length === 5 && ms < D * 3 + 80; },
    'namesOf-parallel'],

  ['report สรุปชื่อ จำนวนรายการ และยอดรวม เป็นข้อความเดียว',
    async () => (await A.report(1)) === 'มะลิ สั่ง 2 รายการ รวม 50 บาท'
             && (await A.report(2)) === 'ต้นกล้า สั่ง 0 รายการ รวม 0 บาท'],
];

// ================= ส่วน ข =================
const CASES_B = [
  ['welcome ใส่ชื่อจริงของผู้ใช้ลงในข้อความต้อนรับ',
    async () => (await B.welcome(1)) === 'สวัสดีคุณ มะลิ' && (await B.welcome(4)) === 'สวัสดีคุณ ภูผา'],

  ['safeName คืน "ไม่ทราบชื่อ" เมื่อไม่พบผู้ใช้ โดยไม่ปล่อยให้ error หลุดออกมา',
    async () => (await B.safeName(99)) === 'ไม่ทราบชื่อ'],

  ['grandTotal รวมยอดของผู้ใช้ทุกคนที่ส่งเข้ามา',
    async () => (await B.grandTotal([1, 3])) === 70],

  ['grandTotal ได้ยอดถูกเมื่อส่งผู้ใช้มาคนเดียว',
    async () => (await B.grandTotal([4])) === 72],

  ['waitOpen รอจริงตามเวลาที่ให้ก่อนจะสำเร็จ',
    async () => { const { ms } = await timed(() => B.waitOpen(120)); return ms >= 110 && ms < 400; }],

  ['waitOpen รอนานขึ้นเมื่อให้เวลามากขึ้น',
    async () => { const { ms } = await timed(() => B.waitOpen(250)); return ms >= 240 && ms < 600; }],

  ['คอมเมนต์ที่ขึ้นต้นด้วย  // แก้:  อย่างน้อย 4 บรรทัด บรรทัดละไม่ต่ำกว่า 8 ตัวอักษร',
    async () => { const src = readFileSync(resolve(process.cwd(), 'src/diagnose.js'), 'utf8');
                  const body = src.split('// ---- เริ่มโค้ดของร้าน ----')[1] || '';
                  const notes = body.split('\n').map(l => l.match(/^\s*\/\/\s*แก้\s*:\s*(.*)$/))
                    .filter(m => m && m[1].trim().length >= 8);
                  return notes.length >= 4; },
    'fix-comments (need 4)'],
];

// ================= ส่วน ค =================
function spies(result) {
  const log = [];
  const loadTodos = () => new Promise((ok, bad) => setTimeout(() => {
    log.push('loaded');
    result instanceof Error ? bad(result) : ok(result);
  }, D));
  const setTodos = (v) => log.push(['todos', v]);
  const setStatus = (s) => log.push(['status', s]);
  return { log, loadTodos, setTodos, setStatus };
}
const statuses = (log) => log.filter(x => Array.isArray(x) && x[0] === 'status').map(x => x[1]);
const todoCalls = (log) => log.filter(x => Array.isArray(x) && x[0] === 'todos');

const CASES_C = [
  ['startLoad บอกสถานะ loading แล้วตามด้วย ready เมื่อโหลดสำเร็จ',
    async () => { const s = spies([{ id: 1 }]);
                  await C.startLoad(s.loadTodos, s.setTodos, s.setStatus);
                  return same(statuses(s.log), ['loading', 'ready']); }],

  ['startLoad เก็บรายการที่ได้จาก loadTodos ด้วย setTodos หนึ่งครั้ง ก่อนบอกสถานะ ready',
    async () => { const data = [{ id: 1 }, { id: 2 }]; const s = spies(data);
                  await C.startLoad(s.loadTodos, s.setTodos, s.setStatus);
                  const t = todoCalls(s.log);
                  const iT = s.log.findIndex(x => x[0] === 'todos');
                  const iR = s.log.findIndex(x => x[0] === 'status' && x[1] === 'ready');
                  return t.length === 1 && t[0][1] === data && iT >= 0 && iT < iR; }],

  ['startLoad บอกสถานะ loading ทันที ก่อนที่รายการจะโหลดเสร็จ',
    async () => { const s = spies([]); const p = C.startLoad(s.loadTodos, s.setTodos, s.setStatus);
                  const first = statuses(s.log)[0], loadedYet = s.log.includes('loaded');
                  if (isPromise(p)) await p.catch(() => {});
                  return first === 'loading' && !loadedYet; }],

  ['เมื่อโหลดพัง startLoad บอกสถานะ loading แล้วตามด้วย error และไม่เรียก setTodos',
    async () => { const s = spies(new Error('เน็ตหลุด'));
                  try { await C.startLoad(s.loadTodos, s.setTodos, s.setStatus); } catch { }
                  return same(statuses(s.log), ['loading', 'error']) && todoCalls(s.log).length === 0; },
    'startLoad-error-status'],

  ['เมื่อโหลดพัง startLoad ต้องจบปกติ ไม่ปล่อยให้ error หลุดออกไป',
    async () => { const s = spies(new Error('เน็ตหลุด'));
                  await C.startLoad(s.loadTodos, s.setTodos, s.setStatus);
                  return statuses(s.log).at(-1) === 'error'; },
    'startLoad-no-throw'],
];

// ================= รันและรายงาน =================
const LIMIT = 2000;
function withLimit(p) {
  let t;
  const stop = new Promise((_, bad) => { t = setTimeout(() => bad(new Error(
    'ไม่เสร็จภายใน 2 วินาที Promise ไม่เคยสำเร็จหรือพัง ลืมเรียก resolve หรือเปล่า')), LIMIT); });
  return Promise.race([p, stop]).finally(() => clearTimeout(t));
}

async function runPart(cases, loaded, file, tag) {
  const rows = [];
  let pass = 0;
  if (loaded.err) {
    rows.push({ ok: false, name: `ไฟล์ ${file} ผิดไวยากรณ์ เทสต์ส่วนนี้ยังไม่ได้รัน`,
                en: `${file} has a syntax error: ${loaded.err}`,
                hint: 'อ่านข้อความด้านล่างแล้วไปแก้บรรทัดที่มันชี้\n' + loaded.err });
    return { rows, pass: 0, total: cases.length };
  }
  for (const [i, [name, run, enLabel]] of cases.entries()) {
    let ok = false, note = '';
    try { ok = (await withLimit(Promise.resolve().then(run))) === true; }
    catch (e) { note = '  (' + String(e && e.message || e).split('\n')[0].slice(0, 80) + ')'; }
    if (ok) pass++;
    // ข้อความ error ภาษาไทยแสดงไม่ได้ในหน้าต่างแบบเก่า ใช้คำอังกฤษแทน
    const enNote = !/[\u0E00-\u0E7F]/.test(note) ? note
      : note.includes('2 วินาที') ? '  (did not finish within 2 s)' : '  (a Promise was rejected)';
    rows.push({ ok, name: name + (ok ? '' : note),
                en: `${tag}${i + 1}: ${enLabel || name.split(' ')[0]}${ok ? '' : enNote}` });
  }
  return { rows, pass, total: cases.length };
}

// error ที่หลุดจาก Promise ที่ไม่มีใครรอ ไม่ให้ตัวตรวจล้ม
process.on('unhandledRejection', () => {});

const parts = [
  { title: 'ส่วน ก  เขียนฟังก์ชันที่ต้องรอ  (src/shop.js)', titleEn: 'Part A - async functions (src/shop.js)',
    r: await runPart(CASES_A, mA, 'src/shop.js', 'A'), full: 1.0 },
  { title: 'ส่วน ข  วินิจฉัยโค้ดที่คนอื่นเขียน  (src/diagnose.js)', titleEn: 'Part B - diagnose (src/diagnose.js)',
    r: await runPart(CASES_B, mB, 'src/diagnose.js', 'B'), full: 0.8 },
  { title: 'ส่วน ค  โหลดรายการงานตอนเปิดแอป  (src/load.js)', titleEn: 'Part C - app loader (src/load.js)',
    r: await runPart(CASES_C, mC, 'src/load.js', 'C'), full: 0.5 },
];

const rows = [];
let sum = 0;
const footer = [], footerEn = [];
for (const p of parts) {
  rows.push({ section: p.title, sectionEn: p.titleEn });
  rows.push(...p.r.rows);
  const sc = p.r.pass / p.r.total * p.full;
  sum += sc;
  footer.push(`${p.title.split('  ')[0]}  ผ่าน ${p.r.pass} จาก ${p.r.total} ข้อ   ${sc.toFixed(2)} จาก ${p.full.toFixed(2)}`);
  footerEn.push(`${p.titleEn.split(' - ')[0]}: ${p.r.pass}/${p.r.total}   ${sc.toFixed(2)} / ${p.full.toFixed(2)}`);
}
footer.push(`รวม ${sum.toFixed(2)} จาก 2.30`);
footerEn.push(`Total ${sum.toFixed(2)} / 2.30`);

report({
  title: 'ปฏิบัติการที่ 3  —  Promise และ async/await',
  titleEn: 'Lab 3 - Promise and async/await',
  rows, footer, footerEn,
});
const all = parts.every(p => p.r.pass === p.r.total);
process.exit(all ? 0 : 1);
