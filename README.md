# RoomWise — ระบบจองห้องประชุม

[![CI](https://github.com/itskotcha/meeting-room/actions/workflows/ci.yml/badge.svg)](https://github.com/itskotcha/meeting-room/actions/workflows/ci.yml)

เว็บแอป Full Stack สำหรับจองห้องประชุมในองค์กร พนักงานดูเวลาว่างของแต่ละห้องและจองได้เอง
ระบบตรวจเวลาทับซ้อนที่ฝั่งเซิร์ฟเวอร์ ส่วนผู้ดูแลระบบจัดการห้องและดูการจองทั้งหมดได้

**เดโม:** https://meeting-room-two-orpin.vercel.app (ใช้บัญชีทดลองในหัวข้อ [วิธีติดตั้งและรัน](#วิธีติดตั้งและรัน))

> เดโมบน Vercel เก็บข้อมูลในหน่วยความจำของ serverless function ข้อมูลการจองจะรีเซ็ตเป็นค่าตั้งต้นเป็นระยะ

![หน้าจองห้อง แสดงตารางเวลาว่างของห้อง](docs/screenshots/03-booking-success.png)

## ทำอะไรได้บ้าง

**พนักงาน**
- เข้าสู่ระบบด้วย JWT (token หมดอายุใน 8 ชั่วโมง)
- ค้นหาห้องตามชื่อหรืออุปกรณ์ และกรองตามจำนวนคน
- ดูตารางเวลาว่างของห้องรายวัน (08:00–20:00) เป็นแถบเวลา
- จองห้อง ถ้าเวลาชนกับการจองเดิม ระบบตอบกลับว่าชนช่วงไหน
- ดูและยกเลิกการจองของตัวเอง (ยกเลิกได้เฉพาะที่ยังไม่เริ่ม)

**ผู้ดูแลระบบ**
- เพิ่ม แก้ไข และปิดใช้งานห้องประชุม (ปิดใช้งานแทนการลบ เพื่อเก็บประวัติการจอง)
- ดูการจองของทุกคน กรองตามวันที่ และยกเลิกแทนผู้ใช้ได้

**กฎการจองที่ตรวจฝั่งเซิร์ฟเวอร์**
- เวลาสิ้นสุดต้องหลังเวลาเริ่ม และอยู่ในช่วง 08:00–20:00
- จองย้อนหลังไม่ได้ และวันที่ต้องมีอยู่จริง
- ห้ามทับกับการจองเดิมในห้องเดียวกัน (จองต่อท้ายพอดีได้ เช่น 10:00–11:00 ต่อด้วย 11:00–12:00)

## ภาพหน้าจอ

| จองชนเวลาเดิม → แจ้งช่วงที่ชน | การจองของฉัน |
|---|---|
| ![จองชนเวลา](docs/screenshots/02-booking-conflict.png) | ![การจองของฉัน](docs/screenshots/04-my-bookings.png) |

| ผู้ดูแลระบบ: จัดการห้อง | ผู้ดูแลระบบ: การจองทั้งหมด |
|---|---|
| ![จัดการห้อง](docs/screenshots/05-admin-rooms.png) | ![การจองทั้งหมด](docs/screenshots/06-all-bookings.png) |

<img src="docs/screenshots/07-mobile.png" alt="หน้าเข้าสู่ระบบบนมือถือ" width="240">

## เทคโนโลยีที่ใช้

| ส่วน | เทคโนโลยี |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS, lucide-react |
| Backend | Node.js, Express (REST API) |
| ฐานข้อมูล | SQLite ผ่าน sql.js (ไม่ต้องติดตั้งฐานข้อมูลแยก) |
| ยืนยันตัวตน | JWT (jsonwebtoken), เก็บรหัสผ่านแบบ hash ด้วย bcrypt |
| ทดสอบ | node:test + Supertest (13 test cases), GitHub Actions |

ทั้งโปรเจกต์เขียนด้วย JavaScript, HTML และ CSS

## โครงสร้างโปรเจกต์

```
meeting-room/
├── client/                 # React + Vite
│   └── src/
│       ├── components/     # หน้าจอและคอมโพเนนต์
│       ├── context/        # AuthContext (สถานะการล็อกอิน)
│       └── lib/            # ตัวเรียก API และฟังก์ชันเวลา
├── server/                 # Express REST API
│   ├── src/
│   │   ├── routes/         # auth, rooms, bookings
│   │   ├── middleware/     # ตรวจ JWT และสิทธิ์ผู้ดูแลระบบ
│   │   ├── db.js           # สร้างตารางและข้อมูลตั้งต้น
│   │   └── validation.js   # กฎการจอง
│   └── tests/              # ทดสอบ API
└── docs/screenshots/
```

## วิธีติดตั้งและรัน

ต้องมี **Node.js 20.12 ขึ้นไป**

```bash
git clone https://github.com/itskotcha/meeting-room.git
cd meeting-room
npm install          # ติดตั้งทั้ง client และ server ในครั้งเดียว
npm run dev          # รัน API (พอร์ต 3001) และหน้าเว็บ (พอร์ต 5173) พร้อมกัน
```

เปิด http://localhost:5173 แล้วเข้าสู่ระบบด้วยบัญชีทดลอง

| บทบาท | ชื่อผู้ใช้ | รหัสผ่าน |
|---|---|---|
| พนักงาน | `somchai` | `user1234` |
| พนักงาน | `suda` | `user1234` |
| ผู้ดูแลระบบ | `admin` | `admin1234` |

ครั้งแรกที่รัน ระบบจะสร้างไฟล์ฐานข้อมูล `server/data/meeting-room.sqlite` พร้อมห้องตัวอย่าง 4 ห้อง
ถ้าอยากเริ่มใหม่ให้ลบไฟล์นี้แล้วรันอีกครั้ง

**คำสั่งอื่น ๆ**

```bash
npm test             # รันชุดทดสอบ API
npm run lint         # ตรวจโค้ดฝั่ง client ด้วย ESLint
npm run build        # build หน้าเว็บไปที่ client/dist
npm start            # รันแบบ production: Express เสิร์ฟทั้ง API และหน้าเว็บที่พอร์ต 3001
```

ก่อนรันแบบ production ให้คัดลอก `server/.env.example` เป็น `server/.env` แล้วตั้ง `JWT_SECRET`

**Deploy บน Vercel:** ใช้ `vercel.json` ที่ build หน้าเว็บจาก `client/` และรัน Express เป็น serverless function ที่ `api/index.js`
ควรตั้ง Environment Variable `JWT_SECRET` ในหน้า Project Settings ของ Vercel ด้วย

## REST API

ทุก endpoint ยกเว้น `/api/health` และ `/api/auth/login` ต้องส่ง header `Authorization: Bearer <token>`

| Method | Endpoint | คำอธิบาย |
|---|---|---|
| POST | `/api/auth/login` | เข้าสู่ระบบ ได้ token และข้อมูลผู้ใช้ |
| GET | `/api/auth/me` | ข้อมูลผู้ใช้จาก token |
| GET | `/api/rooms?q=&minCapacity=` | รายการห้อง ค้นหาและกรองได้ |
| GET | `/api/rooms/:id/schedule?date=` | การจองของห้องในวันที่เลือก |
| POST | `/api/rooms` | เพิ่มห้อง (Admin) |
| PUT | `/api/rooms/:id` | แก้ไขห้อง (Admin) |
| DELETE | `/api/rooms/:id` | ปิดใช้งานห้อง (Admin) |
| GET | `/api/bookings?scope=mine\|all&date=` | การจองของฉัน หรือทั้งหมด (`all` เฉพาะ Admin) |
| POST | `/api/bookings` | จองห้อง ตอบ `409` ถ้าเวลาชน |
| DELETE | `/api/bookings/:id` | ยกเลิกการจอง (เจ้าของหรือ Admin) |

ตัวอย่างการจอง

```http
POST /api/bookings
Content-Type: application/json
Authorization: Bearer <token>

{ "roomId": 2, "title": "ประชุมวางแผน Sprint", "date": "2026-12-21", "startTime": "10:00", "endTime": "11:00" }
```

ถ้าผิดพลาด API ตอบเป็น `{ "error": "ข้อความภาษาไทย" }` พร้อม status code ที่ตรงกับปัญหา (400, 401, 403, 404, 409)

## บทบาทของฉัน

พัฒนาคนเดียวทั้งระบบ (Full Stack)
- ออกแบบฐานข้อมูลและ REST API ด้วย Express รวมถึงกฎตรวจเวลาทับซ้อนและสิทธิ์ผู้ใช้
- ทำระบบยืนยันตัวตนด้วย JWT และเก็บรหัสผ่านแบบ bcrypt hash
- พัฒนาหน้าเว็บด้วย React + Tailwind CSS ทั้งฝั่งพนักงานและผู้ดูแลระบบ
- เขียนชุดทดสอบ API และตั้ง GitHub Actions ให้รันทดสอบ lint และ build ทุกครั้งที่ push
