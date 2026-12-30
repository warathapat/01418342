// 01418342 ปฏิบัติการที่ 3 ส่วน ก — เขียนฟังก์ชันที่ต้องรอ
//
// ใน C ถ้าโปรแกรมต้องรอ เช่น sleep(1) หรือ scanf โปรแกรมทั้งตัวจะหยุดรอ
// ในแอปมือถือทำแบบนั้นไม่ได้ เพราะหน้าจอจะค้างทั้งจอ
// JavaScript จึงคืน Promise ออกมาก่อน แล้วค่อยส่งผลให้ทีหลังเมื่อพร้อม
//
// ฟังก์ชันใน src/api.js คืน Promise ทุกตัว
//   getUser(id)        ได้ { id, name }   ถ้าไม่มีผู้ใช้ id นี้ Promise จะพัง
//   getOrders(userId)  ได้อาร์เรย์ของ { sku, name, price, qty }
//
// กฎสามข้อของสัปดาห์นี้
//   1. ฟังก์ชันที่ใช้ await ข้างใน ต้องประกาศเป็น async
//   2. อยากได้ค่าจาก Promise ต้อง await ก่อนใช้
//   3. try/catch จับ error ของ Promise ได้ก็ต่อเมื่อ await อยู่ข้างใน try
// ชื่อของแต่ละเทสต์ใน  npm run check  คือโจทย์ละเอียดของข้อนั้น

import { getUser, getOrders } from './api.js';

// ก1. คืน Promise ที่สำเร็จหลังจากผ่านไป ms มิลลิวินาที (ไม่ต้องมีค่า)
//     ใช้ new Promise คู่กับ setTimeout
export function sleep(ms) {
}

// ก2. คืนชื่อของผู้ใช้ id นี้
export async function userName(id) {
}

// ก3. คืนชื่อของผู้ใช้ id นี้ ถ้าไม่พบผู้ใช้ให้คืน fallback แทน
export async function userNameOr(id, fallback) {
}

// ก4. คืนยอดรวม price × qty ของทุกคำสั่งซื้อของผู้ใช้คนนี้
export async function orderTotal(userId) {
}

// ก5. คืนอาร์เรย์ชื่อของผู้ใช้ทุก id ตามลำดับเดิม
//     ให้ขอข้อมูลทุกคนพร้อมกัน ไม่ต้องรอทีละคน
export async function namesOf(ids) {
}

// ก6. คืนข้อความสรุปแบบนี้   มะลิ สั่ง 2 รายการ รวม 50 บาท
export async function report(userId) {
}
