import { badRequest } from './errors.js';

export const OPEN_TIME = '08:00';
export const CLOSE_TIME = '20:00';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export const isValidDate = (value) => {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(value);
};

export const isValidTime = (value) => typeof value === 'string' && TIME_RE.test(value);

/** วันที่วันนี้ในรูปแบบ YYYY-MM-DD ตามเวลาเครื่องเซิร์ฟเวอร์ */
export const today = (now = new Date()) => {
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

export const currentTime = (now = new Date()) => {
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(now.getHours())}:${pad(now.getMinutes())}`;
};

/** ตรวจข้อมูลการจอง คืนค่าที่ทำความสะอาดแล้ว หรือโยน 400 */
export function validateBooking(body, now = new Date()) {
  const { roomId, title, date, startTime, endTime } = body ?? {};

  const room = Number(roomId);
  if (!Number.isInteger(room) || room <= 0) throw badRequest('กรุณาเลือกห้องประชุม');

  const cleanTitle = typeof title === 'string' ? title.trim() : '';
  if (cleanTitle.length < 3 || cleanTitle.length > 100) {
    throw badRequest('หัวข้อการประชุมต้องยาว 3–100 ตัวอักษร');
  }

  if (!isValidDate(date)) throw badRequest('วันที่ไม่ถูกต้อง (ใช้รูปแบบ YYYY-MM-DD)');
  if (!isValidTime(startTime) || !isValidTime(endTime)) {
    throw badRequest('เวลาไม่ถูกต้อง (ใช้รูปแบบ HH:MM)');
  }
  if (startTime >= endTime) throw badRequest('เวลาสิ้นสุดต้องหลังเวลาเริ่ม');
  if (startTime < OPEN_TIME || endTime > CLOSE_TIME) {
    throw badRequest(`จองได้เฉพาะช่วง ${OPEN_TIME}–${CLOSE_TIME} น.`);
  }

  const todayStr = today(now);
  if (date < todayStr || (date === todayStr && startTime < currentTime(now))) {
    throw badRequest('ไม่สามารถจองเวลาที่ผ่านมาแล้ว');
  }

  return { roomId: room, title: cleanTitle, date, startTime, endTime };
}

/** ตรวจข้อมูลห้องประชุม (ใช้ทั้งเพิ่มและแก้ไข) */
export function validateRoom(body) {
  const { name, building, floor, capacity, type, equipment = [], description = '' } = body ?? {};

  const cleanName = typeof name === 'string' ? name.trim() : '';
  if (!cleanName || cleanName.length > 60) throw badRequest('ชื่อห้องต้องยาว 1–60 ตัวอักษร');

  const cleanBuilding = typeof building === 'string' ? building.trim() : '';
  if (!cleanBuilding) throw badRequest('กรุณาระบุอาคาร');

  const floorNum = Number(floor);
  if (!Number.isInteger(floorNum) || floorNum < 0 || floorNum > 100) throw badRequest('ชั้นไม่ถูกต้อง');

  const cap = Number(capacity);
  if (!Number.isInteger(cap) || cap < 1 || cap > 500) throw badRequest('ความจุต้องเป็นจำนวนเต็ม 1–500 คน');

  const cleanType = typeof type === 'string' ? type.trim() : '';
  if (!cleanType) throw badRequest('กรุณาระบุประเภทห้อง');

  const list = Array.isArray(equipment)
    ? equipment
    : String(equipment).split(',');
  const cleanEquipment = list.map((e) => String(e).trim()).filter(Boolean).slice(0, 20);

  return {
    name: cleanName,
    building: cleanBuilding,
    floor: floorNum,
    capacity: cap,
    type: cleanType,
    equipment: cleanEquipment,
    description: String(description).trim().slice(0, 300),
  };
}
