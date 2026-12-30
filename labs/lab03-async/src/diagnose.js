// 01418342 ปฏิบัติการที่ 3 ส่วน ข — วินิจฉัยโค้ดที่คนอื่นเขียน
//
// โค้ดข้างล่างเป็นของร้านค้าที่เพื่อนเขียนทิ้งไว้ มีบั๊กอยู่สี่จุด ฟังก์ชันละหนึ่งจุด
// ทุกจุดรันได้โดยไม่มี error สีแดง แต่ได้ผลผิด ซึ่งเป็นบั๊กที่หายากที่สุด
//
// วิธีทำ
//   1. รัน  npm run check  อ่านชื่อเทสต์ที่ตก แล้วเดาก่อนว่าผิดเพราะอะไร
//   2. แก้ให้น้อยที่สุดที่ทำให้ถูก ไม่ต้องเขียนใหม่ทั้งฟังก์ชัน
//   3. เหนือบรรทัดที่แก้ ให้เขียนคอมเมนต์หนึ่งบรรทัดที่ขึ้นต้นว่า  // แก้:
//      แล้วบอกว่าของเดิมผิดเพราะอะไร เช่น
//      // แก้: ...
//      ต้องมีอย่างน้อยสี่บรรทัด หนึ่งบรรทัดต่อหนึ่งบั๊ก ผู้สอนจะสุ่มอ่านเหตุผล

import { getUser, getOrders } from './api.js';

// ---- เริ่มโค้ดของร้าน ----

// ข้อความต้อนรับ
export async function welcome(id) {
  const user = getUser(id);
  return `สวัสดีคุณ ${user.name}`;
}

// ชื่อผู้ใช้ ถ้าไม่พบให้ได้ 'ไม่ทราบชื่อ'
export async function safeName(id) {
  try {
    return getUser(id).then((u) => u.name);
  } catch (e) {
    return 'ไม่ทราบชื่อ';
  }
}

// ยอดรวมของผู้ใช้หลายคน
export async function grandTotal(ids) {
  let total = 0;
  ids.forEach(async (id) => {
    const orders = await getOrders(id);
    for (const o of orders) total += o.price * o.qty;
  });
  return total;
}

// รอให้ร้านเปิด ms มิลลิวินาที
export function waitOpen(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve(), ms);
  });
}
