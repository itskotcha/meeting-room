import crypto from 'node:crypto';
import { createApp } from '../server/src/app.js';
import { openDatabase } from '../server/src/db.js';

// Serverless function บน Vercel: ใช้ Express app ตัวเดียวกับตอนรันในเครื่อง
// ฐานข้อมูลอยู่ในหน่วยความจำ ข้อมูลตัวอย่างจะถูกสร้างใหม่ทุกครั้งที่ฟังก์ชันเริ่มทำงาน (เหมาะสำหรับเดโม)
process.env.TZ = 'Asia/Bangkok';

let appPromise;

async function createServerlessApp() {
  const db = await openDatabase();
  const secret = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
  return createApp({ db, secret });
}

export default async function handler(req, res) {
  appPromise ??= createServerlessApp();
  const app = await appPromise;
  return app(req, res);
}
