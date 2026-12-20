export const OPEN_TIME = '08:00';
export const CLOSE_TIME = '20:00';

const pad = (n) => String(n).padStart(2, '0');

export const todayStr = (now = new Date()) =>
  `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

export const nowTimeStr = (now = new Date()) => `${pad(now.getHours())}:${pad(now.getMinutes())}`;

export const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** แปลง 2026-06-02 เป็น "อ. 2 มิ.ย. 2569" */
export const formatThaiDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('th-TH', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

/** การจองนี้ยังไม่เริ่ม (ยกเลิกได้) หรือไม่ */
export const isUpcoming = (booking, now = new Date()) => {
  const today = todayStr(now);
  return booking.date > today || (booking.date === today && booking.startTime > nowTimeStr(now));
};
