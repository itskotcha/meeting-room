import { Router } from 'express';
import { badRequest, notFound } from '../errors.js';
import { requireAdmin } from '../middleware/auth.js';
import { isValidDate, validateRoom } from '../validation.js';

export const toRoom = (row) => ({
  id: row.id,
  name: row.name,
  building: row.building,
  floor: row.floor,
  capacity: row.capacity,
  type: row.type,
  equipment: JSON.parse(row.equipment),
  description: row.description,
  isActive: row.is_active === 1,
});

export default function roomRoutes({ db, auth }) {
  const router = Router();
  router.use(auth);

  const findRoom = (id) => {
    const row = db.get('SELECT * FROM rooms WHERE id = ? AND is_active = 1', [Number(id)]);
    if (!row) throw notFound('ไม่พบห้องประชุม');
    return row;
  };

  // GET /api/rooms?minCapacity=5&q=board — รายการห้องที่เปิดใช้งาน
  router.get('/', (req, res) => {
    const minCapacity = Number(req.query.minCapacity) || 0;
    const q = String(req.query.q ?? '').trim().toLowerCase();

    const rooms = db
      .all('SELECT * FROM rooms WHERE is_active = 1 AND capacity >= ? ORDER BY building, floor, name', [minCapacity])
      .map(toRoom)
      .filter((r) => !q || `${r.name} ${r.type} ${r.equipment.join(' ')}`.toLowerCase().includes(q));

    res.json({ rooms });
  });

  // GET /api/rooms/:id/schedule?date=YYYY-MM-DD — ตารางการจองของห้องในวันนั้น
  router.get('/:id/schedule', (req, res) => {
    const room = findRoom(req.params.id);
    const { date } = req.query;
    if (!isValidDate(date)) throw badRequest('วันที่ไม่ถูกต้อง');

    const bookings = db.all(
      `SELECT b.id, b.title, b.start_time, b.end_time, u.display_name
         FROM bookings b JOIN users u ON u.id = b.user_id
        WHERE b.room_id = ? AND b.date = ?
        ORDER BY b.start_time`,
      [room.id, date],
    ).map((b) => ({
      id: b.id, title: b.title, startTime: b.start_time, endTime: b.end_time, bookedBy: b.display_name,
    }));

    res.json({ room: toRoom(room), date, bookings });
  });

  // ส่วนของผู้ดูแลระบบ: เพิ่ม แก้ไข ปิดใช้งานห้อง
  router.post('/', requireAdmin, (req, res) => {
    const r = validateRoom(req.body);
    const { lastId } = db.run(
      `INSERT INTO rooms (name, building, floor, capacity, type, equipment, description)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [r.name, r.building, r.floor, r.capacity, r.type, JSON.stringify(r.equipment), r.description],
    );
    res.status(201).json({ room: toRoom(db.get('SELECT * FROM rooms WHERE id = ?', [lastId])) });
  });

  router.put('/:id', requireAdmin, (req, res) => {
    const room = findRoom(req.params.id);
    const r = validateRoom(req.body);
    db.run(
      `UPDATE rooms SET name = ?, building = ?, floor = ?, capacity = ?, type = ?, equipment = ?, description = ?
        WHERE id = ?`,
      [r.name, r.building, r.floor, r.capacity, r.type, JSON.stringify(r.equipment), r.description, room.id],
    );
    res.json({ room: toRoom(db.get('SELECT * FROM rooms WHERE id = ?', [room.id])) });
  });

  // ปิดใช้งานแทนการลบจริง เพื่อเก็บประวัติการจองเดิมไว้
  router.delete('/:id', requireAdmin, (req, res) => {
    const room = findRoom(req.params.id);
    db.run('UPDATE rooms SET is_active = 0 WHERE id = ?', [room.id]);
    res.status(204).end();
  });

  return router;
}
