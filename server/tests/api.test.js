import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { openDatabase } from '../src/db.js';

// ตรึงเวลา "ตอนนี้" ไว้ที่ 1 มิ.ย. 2026 09:00 เพื่อให้ผลทดสอบไม่ขึ้นกับวันที่รันจริง
const NOW = new Date(2026, 5, 1, 9, 0);
const TOMORROW = '2026-06-02';

let db;
let app;
let adminToken;
let staffToken;
let otherToken;

const login = async (username, password) => {
  const res = await request(app).post('/api/auth/login').send({ username, password });
  return res.body.token;
};

const book = (token, body) => request(app)
  .post('/api/bookings')
  .set('Authorization', `Bearer ${token}`)
  .send({ roomId: 1, title: 'ประชุมทีม', date: TOMORROW, startTime: '10:00', endTime: '11:00', ...body });

before(async () => {
  db = await openDatabase();
  app = createApp({ db, secret: 'test-secret', now: () => NOW });
  adminToken = await login('admin', 'admin1234');
  staffToken = await login('somchai', 'user1234');
  otherToken = await login('suda', 'user1234');
});

after(() => db.close());

test('เข้าสู่ระบบด้วยรหัสผ่านผิดได้ 401', async () => {
  const res = await request(app).post('/api/auth/login').send({ username: 'admin', password: 'wrong' });
  assert.equal(res.status, 401);
  assert.ok(res.body.error);
});

test('เข้าสู่ระบบสำเร็จได้ token และข้อมูลผู้ใช้', async () => {
  const res = await request(app).post('/api/auth/login').send({ username: 'admin', password: 'admin1234' });
  assert.equal(res.status, 200);
  assert.ok(res.body.token);
  assert.equal(res.body.user.role, 'admin');
  assert.equal(res.body.user.password_hash, undefined);
});

test('เรียก API ที่ต้องล็อกอินโดยไม่มี token ได้ 401', async () => {
  const res = await request(app).get('/api/rooms');
  assert.equal(res.status, 401);
});

test('ดูรายการห้องและกรองตามความจุได้', async () => {
  const res = await request(app).get('/api/rooms?minCapacity=10').set('Authorization', `Bearer ${staffToken}`);
  assert.equal(res.status, 200);
  assert.ok(res.body.rooms.length > 0);
  assert.ok(res.body.rooms.every((r) => r.capacity >= 10));
});

test('จองห้องสำเร็จได้ 201', async () => {
  const res = await book(staffToken, {});
  assert.equal(res.status, 201);
  assert.equal(res.body.booking.roomId, 1);
  assert.equal(res.body.booking.startTime, '10:00');
});

test('จองช่วงเวลาที่ทับกับการจองเดิมได้ 409', async () => {
  const res = await book(otherToken, { startTime: '10:30', endTime: '11:30' });
  assert.equal(res.status, 409);
  assert.match(res.body.error, /10:00/);
});

test('จองต่อท้ายพอดี (เริ่มตอนอีกการจองจบ) ทำได้', async () => {
  const res = await book(otherToken, { startTime: '11:00', endTime: '12:00' });
  assert.equal(res.status, 201);
});

test('ข้อมูลการจองไม่ถูกต้องได้ 400', async () => {
  const cases = [
    { startTime: '12:00', endTime: '11:00' }, // จบก่อนเริ่ม
    { startTime: '07:00', endTime: '08:30' }, // ก่อนเวลาเปิด
    { date: '2026-05-31' },                   // วันที่ผ่านมาแล้ว
    { date: '2026-02-30' },                   // วันที่ไม่มีจริง
    { title: 'ab' },                          // หัวข้อสั้นเกินไป
  ];
  for (const body of cases) {
    const res = await book(staffToken, { ...body, startTime: body.startTime ?? '15:00', endTime: body.endTime ?? '16:00' });
    assert.equal(res.status, 400, JSON.stringify(body));
  }
});

test('ตารางห้องแสดงการจองของวันนั้นเรียงตามเวลา', async () => {
  const res = await request(app).get(`/api/rooms/1/schedule?date=${TOMORROW}`).set('Authorization', `Bearer ${staffToken}`);
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.bookings.map((b) => b.startTime), ['10:00', '11:00']);
});

test('ผู้ใช้ทั่วไปเห็นเฉพาะการจองของตัวเอง และดูทั้งหมดไม่ได้', async () => {
  const mine = await request(app).get('/api/bookings').set('Authorization', `Bearer ${staffToken}`);
  assert.equal(mine.body.bookings.length, 1);

  const all = await request(app).get('/api/bookings?scope=all').set('Authorization', `Bearer ${staffToken}`);
  assert.equal(all.status, 403);

  const adminAll = await request(app).get('/api/bookings?scope=all').set('Authorization', `Bearer ${adminToken}`);
  assert.equal(adminAll.body.bookings.length, 2);
});

test('ยกเลิกการจองของคนอื่นไม่ได้ แต่เจ้าของยกเลิกได้', async () => {
  const { body } = await request(app).get('/api/bookings').set('Authorization', `Bearer ${staffToken}`);
  const id = body.bookings[0].id;

  const byOther = await request(app).delete(`/api/bookings/${id}`).set('Authorization', `Bearer ${otherToken}`);
  assert.equal(byOther.status, 403);

  const byOwner = await request(app).delete(`/api/bookings/${id}`).set('Authorization', `Bearer ${staffToken}`);
  assert.equal(byOwner.status, 204);
});

test('เฉพาะผู้ดูแลระบบเพิ่มห้องได้', async () => {
  const room = { name: 'Room D-401', building: 'D', floor: 4, capacity: 6, type: 'Medium', equipment: 'TV, Whiteboard' };

  const byStaff = await request(app).post('/api/rooms').set('Authorization', `Bearer ${staffToken}`).send(room);
  assert.equal(byStaff.status, 403);

  const byAdmin = await request(app).post('/api/rooms').set('Authorization', `Bearer ${adminToken}`).send(room);
  assert.equal(byAdmin.status, 201);
  assert.deepEqual(byAdmin.body.room.equipment, ['TV', 'Whiteboard']);
});

test('ห้องที่ปิดใช้งานแล้วจองไม่ได้', async () => {
  const del = await request(app).delete('/api/rooms/2').set('Authorization', `Bearer ${adminToken}`);
  assert.equal(del.status, 204);

  const res = await book(staffToken, { roomId: 2 });
  assert.equal(res.status, 404);
});
