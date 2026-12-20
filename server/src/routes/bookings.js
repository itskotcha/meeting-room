import { Router } from 'express';
import { badRequest, conflict, forbidden, notFound } from '../errors.js';
import { currentTime, isValidDate, today, validateBooking } from '../validation.js';

const SELECT_BOOKING = `
  SELECT b.id, b.room_id, b.user_id, b.title, b.date, b.start_time, b.end_time, b.created_at,
         r.name AS room_name, r.building, r.floor, u.display_name
    FROM bookings b
    JOIN rooms r ON r.id = b.room_id
    JOIN users u ON u.id = b.user_id`;

const toBooking = (row) => ({
  id: row.id,
  roomId: row.room_id,
  roomName: row.room_name,
  location: `อาคาร ${row.building} ชั้น ${row.floor}`,
  userId: row.user_id,
  bookedBy: row.display_name,
  title: row.title,
  date: row.date,
  startTime: row.start_time,
  endTime: row.end_time,
  createdAt: row.created_at,
});

export default function bookingRoutes({ db, auth, now = () => new Date() }) {
  const router = Router();
  router.use(auth);

  // GET /api/bookings?scope=mine|all&date=YYYY-MM-DD
  // ผู้ใช้ทั่วไปเห็นเฉพาะของตัวเอง ผู้ดูแลระบบดูทั้งหมดได้
  router.get('/', (req, res) => {
    const scope = req.query.scope === 'all' ? 'all' : 'mine';
    if (scope === 'all' && req.user.role !== 'admin') throw forbidden('เฉพาะผู้ดูแลระบบเท่านั้น');

    const where = [];
    const params = [];
    if (scope === 'mine') {
      where.push('b.user_id = ?');
      params.push(req.user.id);
    }
    if (req.query.date) {
      if (!isValidDate(req.query.date)) throw badRequest('วันที่ไม่ถูกต้อง');
      where.push('b.date = ?');
      params.push(req.query.date);
    }

    const sql = `${SELECT_BOOKING} ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
                 ORDER BY b.date DESC, b.start_time DESC`;
    res.json({ bookings: db.all(sql, params).map(toBooking) });
  });

  // POST /api/bookings — จองห้อง (ตรวจเวลาทับซ้อนที่ฝั่งเซิร์ฟเวอร์)
  router.post('/', (req, res) => {
    const data = validateBooking(req.body, now());

    const room = db.get('SELECT id FROM rooms WHERE id = ? AND is_active = 1', [data.roomId]);
    if (!room) throw notFound('ไม่พบห้องประชุม');

    // ช่วงเวลาสองช่วงชนกันเมื่อ เริ่มใหม่ < จบเดิม และ จบใหม่ > เริ่มเดิม
    const clash = db.get(
      `SELECT start_time, end_time FROM bookings
        WHERE room_id = ? AND date = ? AND ? < end_time AND ? > start_time
        LIMIT 1`,
      [data.roomId, data.date, data.startTime, data.endTime],
    );
    if (clash) {
      throw conflict(`ห้องนี้ถูกจองแล้วช่วง ${clash.start_time}–${clash.end_time} น.`);
    }

    const { lastId } = db.run(
      'INSERT INTO bookings (room_id, user_id, title, date, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?)',
      [data.roomId, req.user.id, data.title, data.date, data.startTime, data.endTime],
    );
    res.status(201).json({ booking: toBooking(db.get(`${SELECT_BOOKING} WHERE b.id = ?`, [lastId])) });
  });

  // DELETE /api/bookings/:id — ยกเลิกการจอง (เจ้าของหรือผู้ดูแลระบบ เฉพาะที่ยังไม่ถึงเวลา)
  router.delete('/:id', (req, res) => {
    const booking = db.get('SELECT * FROM bookings WHERE id = ?', [Number(req.params.id)]);
    if (!booking) throw notFound('ไม่พบการจอง');
    if (booking.user_id !== req.user.id && req.user.role !== 'admin') {
      throw forbidden('ยกเลิกได้เฉพาะการจองของตัวเอง');
    }

    const current = now();
    const started = booking.date < today(current)
      || (booking.date === today(current) && booking.start_time <= currentTime(current));
    if (started) throw badRequest('ไม่สามารถยกเลิกการจองที่เริ่มไปแล้ว');

    db.run('DELETE FROM bookings WHERE id = ?', [booking.id]);
    res.status(204).end();
  });

  return router;
}
