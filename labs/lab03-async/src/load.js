// 01418342 ปฏิบัติการที่ 3 ส่วน ค — โหลดรายการงานตอนเปิดแอป
//
// ฟังก์ชันนี้จะถูกเรียกจาก App.js ของแอป todo ตอนแอปเปิดขึ้นมา
//   startLoad(loadTodos, setTodos, setStatus)
//
//   loadTodos  ฟังก์ชันที่คืน Promise ของรายการงาน  ในแอปคือ loadTodos จาก api.js
//   setTodos   ฟังก์ชันสำหรับเก็บรายการ  ในแอปคือ setTodos จาก useState
//   setStatus  ฟังก์ชันสำหรับบอกสถานะ ส่งได้สามค่า  'loading'  'ready'  'error'
//
// ลำดับที่ต้องเกิด
//   บอกสถานะ 'loading' ทันที
//   รอรายการจาก loadTodos
//   ได้รายการแล้ว เก็บด้วย setTodos แล้วบอกสถานะ 'ready'
//   ถ้าโหลดพัง บอกสถานะ 'error' และห้ามให้ error หลุดออกไปจากฟังก์ชันนี้
//     (ถ้าลืมจับ error สถานะจะไม่เคยเปลี่ยนเป็น 'error' หน้าจอจะค้างที่ กำลังโหลด… ไปตลอด)

export async function startLoad(loadTodos, setTodos, setStatus) {
}
