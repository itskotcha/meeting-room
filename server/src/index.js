import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { openDatabase } from './db.js';

// อ่านค่าจาก server/.env ถ้ามี (Node 20.12 ขึ้นไป)
try {
  process.loadEnvFile(new URL('../.env', import.meta.url));
} catch {
  // ไม่มีไฟล์ .env ก็ใช้ค่าเริ่มต้น
}

const here = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3001;
const DB_FILE = process.env.DB_FILE || path.resolve(here, '../data/meeting-room.sqlite');

let secret = process.env.JWT_SECRET;
if (!secret) {
  if (process.env.NODE_ENV === 'production') {
    console.error('ต้องตั้งค่า JWT_SECRET ก่อนรันในโหมด production');
    process.exit(1);
  }
  secret = 'dev-only-secret';
  console.warn('⚠️  ยังไม่ได้ตั้ง JWT_SECRET กำลังใช้ค่าสำหรับพัฒนาเท่านั้น');
}

const db = await openDatabase({ filePath: DB_FILE });
const app = createApp({ db, secret });

app.listen(PORT, () => {
  console.log(`API พร้อมใช้งานที่ http://localhost:${PORT}/api`);
});
