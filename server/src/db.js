import fs from 'node:fs';
import path from 'node:path';
import initSqlJs from 'sql.js';
import bcrypt from 'bcryptjs';

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    username      TEXT    NOT NULL UNIQUE,
    password_hash TEXT    NOT NULL,
    display_name  TEXT    NOT NULL,
    role          TEXT    NOT NULL CHECK (role IN ('admin', 'staff'))
  );

  CREATE TABLE IF NOT EXISTS rooms (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL,
    building    TEXT    NOT NULL,
    floor       INTEGER NOT NULL,
    capacity    INTEGER NOT NULL CHECK (capacity > 0),
    type        TEXT    NOT NULL,
    equipment   TEXT    NOT NULL DEFAULT '[]',
    description TEXT    NOT NULL DEFAULT '',
    is_active   INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    room_id    INTEGER NOT NULL REFERENCES rooms(id),
    user_id    INTEGER NOT NULL REFERENCES users(id),
    title      TEXT    NOT NULL,
    date       TEXT    NOT NULL,
    start_time TEXT    NOT NULL,
    end_time   TEXT    NOT NULL,
    created_at TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_bookings_room_date ON bookings (room_id, date);
`;

const SEED_USERS = [
  { username: 'admin', password: 'admin1234', displayName: 'ผู้ดูแลระบบ', role: 'admin' },
  { username: 'somchai', password: 'user1234', displayName: 'สมชาย ใจดี', role: 'staff' },
  { username: 'suda', password: 'user1234', displayName: 'สุดา มีสุข', role: 'staff' },
];

const SEED_ROOMS = [
  { name: 'Room A-201', building: 'A', floor: 2, capacity: 4, type: 'Small',
    equipment: ['TV 43"', 'Whiteboard'], description: 'ห้องขนาดเล็ก เหมาะสำหรับคุยงานภายในทีม' },
  { name: 'Room B-305', building: 'B', floor: 3, capacity: 8, type: 'Medium',
    equipment: ['Projector', 'Conference phone'], description: 'ห้องมาตรฐาน พร้อมอุปกรณ์ประชุมทางไกล' },
  { name: 'Room C-101', building: 'C', floor: 1, capacity: 15, type: 'Large',
    equipment: ['Smart TV 65"', 'Video conference', 'Sound system'], description: 'ห้องใหญ่ รองรับการประชุมหลายทีม' },
  { name: 'Boardroom A-501', building: 'A', floor: 5, capacity: 20, type: 'Boardroom',
    equipment: ['Full AV setup', 'Catering area'], description: 'ห้องประชุมผู้บริหาร' },
];

/**
 * ห่อ sql.js ให้เรียกใช้ง่าย และบันทึกลงไฟล์ทุกครั้งที่มีการเขียนข้อมูล
 * ถ้าไม่ระบุ filePath จะเป็นฐานข้อมูลในหน่วยความจำ (ใช้ตอนทดสอบ)
 */
export async function openDatabase({ filePath = null, seed = true } = {}) {
  const SQL = await initSqlJs();
  const existing = filePath && fs.existsSync(filePath) ? fs.readFileSync(filePath) : null;
  const raw = existing ? new SQL.Database(existing) : new SQL.Database();

  raw.run('PRAGMA foreign_keys = ON;');
  raw.exec(SCHEMA);

  const save = () => {
    if (!filePath) return;
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, Buffer.from(raw.export()));
  };

  const all = (sql, params = []) => {
    const stmt = raw.prepare(sql);
    try {
      stmt.bind(params);
      const rows = [];
      while (stmt.step()) rows.push(stmt.getAsObject());
      return rows;
    } finally {
      stmt.free();
    }
  };

  const get = (sql, params = []) => all(sql, params)[0] ?? null;

  const run = (sql, params = []) => {
    raw.run(sql, params);
    const { id } = get('SELECT last_insert_rowid() AS id');
    const { changes } = get('SELECT changes() AS changes');
    save();
    return { lastId: id, changes };
  };

  const db = { all, get, run, close: () => raw.close() };

  if (seed && get('SELECT COUNT(*) AS n FROM users').n === 0) {
    for (const u of SEED_USERS) {
      run('INSERT INTO users (username, password_hash, display_name, role) VALUES (?, ?, ?, ?)',
        [u.username, bcrypt.hashSync(u.password, 10), u.displayName, u.role]);
    }
    for (const r of SEED_ROOMS) {
      run(`INSERT INTO rooms (name, building, floor, capacity, type, equipment, description)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [r.name, r.building, r.floor, r.capacity, r.type, JSON.stringify(r.equipment), r.description]);
    }
  }

  return db;
}
