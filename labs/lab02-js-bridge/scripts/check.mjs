// ตัวตรวจงานของปฏิบัติการที่ 2  —  นิสิตไม่ต้องแก้ไฟล์นี้
//
// ตรวจสามไฟล์แยกกัน ไฟล์ไหนผิดไวยากรณ์จะเสียเฉพาะส่วนของไฟล์นั้น ส่วนอื่นยังตรวจต่อได้
//   ส่วน ก  src/bridge.js    แปลโค้ดจาก C            12 ข้อ  1.0 คะแนน
//   ส่วน ข  src/todo.js      อัปเดตรายการแบบ React     8 ข้อ  0.8 คะแนน
//   ส่วน ค  src/diagnose.js  วินิจฉัยโค้ดที่คนอื่นเขียน  5 ข้อ  0.5 คะแนน
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { report } from './report.mjs';

async function load(file) {
  const p = resolve(process.cwd(), file);
  try { return { mod: await import(pathToFileURL(p).href) }; }
  catch (e) { return { err: String(e.message).split('\n')[0] }; }
}

const near = (a, b) => typeof a === 'number' && Math.abs(a - b) < 1e-9;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// แช่แข็งข้อมูลที่ส่งเข้าไป ถ้าฟังก์ชันแอบแก้ของเดิม จะเกิด error ที่บอกชัดว่าแก้ตรงไหน
const freeze = (v) => {
  if (v && typeof v === 'object') { Object.values(v).forEach(freeze); Object.freeze(v); }
  return v;
};

const [mA, mB, mC] = await Promise.all([load('src/bridge.js'), load('src/todo.js'), load('src/diagnose.js')]);
const A = mA.mod || {}, B = mB.mod || {}, C = mC.mod || {};

// ================= ส่วน ก =================
const CASES_A = [
  ['toCelsius แปลงอุณหภูมิได้ถูกต้องทั้งค่าบวกและค่าลบ',
    () => near(A.toCelsius(212), 100) && near(A.toCelsius(32), 0) && near(A.toCelsius(-40), -40)],

  ['addItem ต้องไม่แก้อาร์เรย์เดิม แต่คืนอาร์เรย์ใหม่',
    () => { const a = [1, 2, 3]; const r = A.addItem(a, 4);
            return same(r, [1, 2, 3, 4]) && same(a, [1, 2, 3]) && r !== a; }],

  ['countWords นับคำได้ถูกเมื่อมีช่องว่างซ้อนกันหลายช่อง',
    () => A.countWords('  กิน   ข้าว  ยัง ') === 3 && A.countWords('a  b') === 2],

  ['countWords คืน 0 เมื่อสตริงว่างหรือมีแต่ช่องว่าง',
    () => A.countWords('') === 0 && A.countWords('    ') === 0],

  ['sumEven รวมเฉพาะเลขคู่ และคืน 0 เมื่ออาร์เรย์ว่าง',
    () => A.sumEven([1, 2, 3, 4, 5, 6]) === 12 && A.sumEven([]) === 0],

  ['sumEven นับเลขคู่ที่ติดลบด้วย',
    () => A.sumEven([-4, -3, 2]) === -2],

  ['maxOf คืนค่าสูงสุด และคืน 0 เมื่ออาร์เรย์ว่าง',
    () => A.maxOf([3, 9, 2]) === 9 && A.maxOf([]) === 0],

  ['maxOf ทำงานถูกเมื่อทุกค่าติดลบ',
    () => A.maxOf([-5, -2, -9]) === -2],

  ['reverseWords กลับลำดับคำ และผลลัพธ์คั่นด้วยช่องว่างหนึ่งตัว',
    () => A.reverseWords('  one   two three ') === 'three two one'],

  ['samePoint เทียบพิกัดจากค่าข้างใน ไม่ใช่จากตัวออบเจกต์',
    () => A.samePoint({ x: 1, y: 2 }, { x: 1, y: 2 }) === true
       && A.samePoint({ x: 1, y: 2 }, { x: 1, y: 3 }) === false],

  ['samePoint ไม่ถือว่าเลข 5 เท่ากับสตริง "5"',
    () => A.samePoint({ x: 5, y: 0 }, { x: '5', y: 0 }) === false],

  ['renameKey ต้องไม่แก้ออบเจกต์เดิม แต่คืนออบเจกต์ใหม่',
    () => { const o = { name: 'ก', qty: 2 }; const r = A.renameKey(o, 'qty', 'total');
            return same(r, { name: 'ก', total: 2 }) && same(o, { name: 'ก', qty: 2 }) && r !== o; }],
];

// ================= ส่วน ข =================
// id ไม่ได้เรียงกันโดยตั้งใจ  id ใหม่ต้องมาจากค่ามากที่สุด ไม่ใช่จากความยาวรายการหรือตัวสุดท้าย
const todos = () => freeze([
  { id: 1, title: 'ซื้อนม', done: false },
  { id: 5, title: 'อ่านหนังสือ', done: true },
  { id: 2, title: 'ส่งการบ้าน', done: false },
]);

const CASES_B = [
  ['addTodo ต่อท้ายงานใหม่ที่ id มากกว่า id ที่มากที่สุดในรายการอยู่หนึ่ง และ done เป็น false',
    () => { const l = todos(); const r = B.addTodo(l, 'ล้างจาน');
            return r.length === 4 && same(r.slice(0, 3), l)
                && same(r[3], { id: 6, title: 'ล้างจาน', done: false }); }],

  ['addTodo กับรายการว่าง ให้งานแรกได้ id 1',
    () => same(B.addTodo(freeze([]), 'งานแรก'), [{ id: 1, title: 'งานแรก', done: false }])],

  ['addTodo ต้องไม่แก้รายการเดิม แต่คืนรายการใหม่',
    () => { const l = todos(); const before = JSON.stringify(l); const r = B.addTodo(l, 'x');
            return Array.isArray(r) && r.length === l.length + 1
                && r !== l && JSON.stringify(l) === before; }],

  ['removeTodo ลบเฉพาะงานที่ id ตรง และคืนรายการใหม่โดยไม่แก้รายการเดิม',
    () => { const l = todos(); const before = JSON.stringify(l); const r = B.removeTodo(l, 5);
            return same(r.map(t => t.id), [1, 2]) && r !== l && JSON.stringify(l) === before; }],

  ['removeTodo ไม่ถือว่า id 2 กับสตริง "2" เป็นงานเดียวกัน',
    () => B.removeTodo(todos(), '2').length === 3],

  ['toggleDone สลับ done ของงานที่ id ตรง โดยไม่แก้ออบเจกต์งานเดิม',
    () => { const l = todos();
            const r1 = B.toggleDone(l, 1), r5 = B.toggleDone(l, 5);
            return r1[0].done === true && r5[1].done === false
                && l[0].done === false && l[1].done === true; }],

  ['toggleDone งานที่ไม่ได้แก้ต้องเป็นออบเจกต์ตัวเดิม ส่วนงานที่แก้ต้องเป็นออบเจกต์ใหม่',
    () => { const l = todos(); const r = B.toggleDone(l, 1);
            return r !== l && r[0] !== l[0] && r[1] === l[1] && r[2] === l[2]; }],

  ['pendingTitles คืนชื่องานที่ยังไม่เสร็จตามลำดับเดิม และคืนอาร์เรย์ว่างเมื่อไม่มี',
    () => same(B.pendingTitles(todos()), ['ซื้อนม', 'ส่งการบ้าน'])
       && same(B.pendingTitles(freeze([])), [])
       && same(B.pendingTitles(freeze([{ id: 1, title: 'a', done: true }])), [])],
];

// ================= ส่วน ค =================
const cart = () => freeze([
  { sku: 'A01', name: 'ปากกา', price: 15, qty: 2 },
  { sku: 'B07', name: 'สมุด', price: 20, qty: 1 },
]);

const CASES_C = [
  ['addToCart คืนตะกร้าใบใหม่ที่มีสินค้าเพิ่ม โดยตะกร้าเดิมต้องไม่เปลี่ยน',
    () => { const c = cart(); const item = { sku: 'C11', name: 'ยางลบ', price: 5, qty: 1 };
            const r = C.addToCart(c, item);
            return r !== c && r.length === 3 && r[2].sku === 'C11' && c.length === 2; }],

  ['cartHas หาเจอเมื่อรหัสสินค้าตรงกัน แม้จะเป็นออบเจกต์คนละตัว',
    () => C.cartHas(cart(), { sku: 'A01', name: 'ปากกา', price: 15, qty: 2 }) === true
       && C.cartHas(cart(), { sku: 'Z99', name: 'ไม่มี', price: 1, qty: 1 }) === false],

  ['checkPin ผ่านเฉพาะรหัสที่พิมพ์มาตรงทุกตัวอักษร',
    () => C.checkPin('4321') === true
       && ['04321', ' 4321', '4321 ', '4321.0', ''].every(s => C.checkPin(s) === false)],

  ['totalAfterDiscount คิดยอดรวมหลังหักส่วนลดได้ถูก',
    () => near(C.totalAfterDiscount(cart(), 10), 45) && near(C.totalAfterDiscount(cart(), 0), 50)],

  ['มีคอมเมนต์ที่ขึ้นต้นด้วย แก้: อธิบายเหตุผลครบสี่จุดในไฟล์ diagnose.js',
    () => { let txt = '';
            try { txt = readFileSync(resolve(process.cwd(), 'src/diagnose.js'), 'utf8'); } catch {}
            const notes = txt.split(/\r?\n/)
              .map(l => l.match(/^\s*\/\/\s*แก้\s*:\s*(.*)$/))
              .filter(m => m && m[1].trim().length >= 8);
            return notes.length >= 4; },
    'fix-comments (need 4)'],
];

// ================= รันและรายงาน =================
function runPart(cases, loaded, file, tag) {
  const rows = [];
  let pass = 0;
  if (loaded.err) {
    rows.push({ ok: false, name: `ไฟล์ ${file} ผิดไวยากรณ์ เทสต์ส่วนนี้ยังไม่ได้รัน`,
                en: `${file} has a syntax error: ${loaded.err}`,
                hint: 'อ่านข้อความด้านล่างแล้วไปแก้บรรทัดที่มันชี้\n' + loaded.err });
    return { rows, pass: 0, total: cases.length };
  }
  // ป้ายอังกฤษ: ใช้ชื่อฟังก์ชันที่อยู่ต้นชื่อข้อ หรือป้ายที่ใส่ไว้เป็นตัวที่สาม
  cases.forEach(([name, run, enLabel], i) => {
    let ok = false, note = '';
    try { ok = run() === true; }
    catch (e) { note = '  (' + String(e.message).split('\n')[0].slice(0, 70) + ')'; }
    if (ok) pass++;
    rows.push({ ok, name: name + (ok ? '' : note),
                en: `${tag}${i + 1}: ${enLabel || name.split(' ')[0]}${ok ? '' : note}` });
  });
  return { rows, pass, total: cases.length };
}

const parts = [
  { title: 'ส่วน ก  แปลโค้ดจาก C  (src/bridge.js)', titleEn: 'Part A - C to JS (src/bridge.js)',
    r: runPart(CASES_A, mA, 'src/bridge.js', 'A'), full: 1.0 },
  { title: 'ส่วน ข  อัปเดตรายการโดยไม่แก้ของเดิม  (src/todo.js)', titleEn: 'Part B - immutable updates (src/todo.js)',
    r: runPart(CASES_B, mB, 'src/todo.js', 'B'), full: 0.8 },
  { title: 'ส่วน ค  วินิจฉัยโค้ดที่คนอื่นเขียน  (src/diagnose.js)', titleEn: 'Part C - diagnose (src/diagnose.js)',
    r: runPart(CASES_C, mC, 'src/diagnose.js', 'C'), full: 0.5 },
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
  title: 'ปฏิบัติการที่ 2  —  JavaScript สำหรับผู้ที่มาจาก C และ Java',
  titleEn: 'Lab 2 - JavaScript for C and Java programmers',
  rows, footer, footerEn,
});
const all = parts.every(p => p.r.pass === p.r.total);
process.exit(all ? 0 : 1);
