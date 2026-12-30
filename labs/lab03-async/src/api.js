// 01418342 ปฏิบัติการที่ 3 — เซิร์ฟเวอร์ร้านค้าจำลอง  ไฟล์นี้ให้มาแล้ว ห้ามแก้
//
// ทุกฟังก์ชันในไฟล์นี้ทำตัวเหมือนเรียกข้อมูลผ่านเน็ต คือไม่ได้คืนข้อมูลทันที
// แต่คืน Promise ซึ่งจะได้ข้อมูลหลังจากรอไปสักพัก
// ผู้ใช้แต่ละคนใช้เวลาไม่เท่ากัน เหมือนเซิร์ฟเวอร์จริงที่ตอบช้าเร็วไม่แน่นอน

// ระยะเวลารอเป็นมิลลิวินาที  ตัวตรวจจะปรับให้สั้นลงตอนตรวจ
export const settings = { delay: 300 };

const USERS = [
  { id: 1, name: 'มะลิ', wait: 3 },
  { id: 2, name: 'ต้นกล้า', wait: 1 },
  { id: 3, name: 'ใบเตย', wait: 2 },
  { id: 4, name: 'ภูผา', wait: 1 },
  { id: 5, name: 'น้ำฝน', wait: 2 },
];

const ORDERS = {
  1: [{ sku: 'A01', name: 'ปากกา', price: 15, qty: 2 },
      { sku: 'B07', name: 'สมุด', price: 20, qty: 1 }],
  2: [],
  3: [{ sku: 'C03', name: 'ยางลบ', price: 5, qty: 4 }],
  4: [{ sku: 'B07', name: 'สมุด', price: 20, qty: 3 },
      { sku: 'D11', name: 'ไม้บรรทัด', price: 12, qty: 1 }],
  5: [],
};

const TODOS = [
  { id: 1, title: 'ซื้อนม', done: false },
  { id: 5, title: 'ส่งการบ้าน', done: true },
  { id: 2, title: 'ล้างจาน', done: false },
];

function later(ms, work) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try { resolve(work()); } catch (e) { reject(e); }
    }, ms);
  });
}

// ผู้ใช้ตาม id   ได้ { id, name }   ถ้าไม่มี id นี้ Promise จะพังด้วย Error
export function getUser(id) {
  const u = USERS.find((x) => x.id === id);
  return later(settings.delay * (u ? u.wait : 1), () => {
    if (!u) throw new Error(`ไม่พบผู้ใช้ id ${id}`);
    return Object.freeze({ id: u.id, name: u.name });
  });
}

// คำสั่งซื้อทั้งหมดของผู้ใช้   ได้อาร์เรย์ของ { sku, name, price, qty }   ไม่มีคำสั่งซื้อได้อาร์เรย์ว่าง
export function getOrders(userId) {
  return later(settings.delay, () =>
    Object.freeze((ORDERS[userId] || []).map((o) => Object.freeze({ ...o }))));
}

// รายการงานเริ่มต้นของแอป todo  ใช้เวลาโหลดหนึ่งวินาที
export function loadTodos() {
  return later(1000, () => TODOS.map((t) => ({ ...t })));
}

// แบบที่โหลดไม่สำเร็จ  เอาไว้ลองดูว่าแอปแสดงสถานะ error ถูกไหม
export function loadTodosBroken() {
  return later(1000, () => { throw new Error('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้'); });
}
