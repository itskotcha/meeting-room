import { useEffect, useState } from 'react';
import { Calendar, X } from 'lucide-react';
import { api } from '../lib/api';
import { CLOSE_TIME, OPEN_TIME, formatThaiDate, todayStr, toMinutes } from '../lib/time';

const DAY_START = toMinutes(OPEN_TIME);
const DAY_LENGTH = toMinutes(CLOSE_TIME) - DAY_START;
const HOURS = Array.from({ length: DAY_LENGTH / 60 + 1 }, (_, i) => 8 + i);

/** แถบเวลา 08:00–20:00 แสดงช่วงที่ถูกจองแล้ว */
function DayTimeline({ bookings }) {
  return (
    <div>
      <div className="relative h-9 overflow-hidden rounded-lg bg-emerald-50 ring-1 ring-emerald-100">
        {bookings.map((b) => {
          const left = ((toMinutes(b.startTime) - DAY_START) / DAY_LENGTH) * 100;
          const width = ((toMinutes(b.endTime) - toMinutes(b.startTime)) / DAY_LENGTH) * 100;
          return (
            <div
              key={b.id}
              title={`${b.startTime}–${b.endTime} ${b.title}`}
              className="absolute inset-y-0 border-x border-white bg-rose-400/80"
              style={{ left: `${left}%`, width: `${width}%` }}
            />
          );
        })}
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-slate-400">
        {HOURS.filter((h) => h % 2 === 0).map((h) => <span key={h}>{h}:00</span>)}
      </div>
      <div className="mt-1 flex gap-3 text-xs text-slate-500">
        <span className="flex items-center gap-1"><i className="inline-block h-2.5 w-2.5 rounded-sm bg-emerald-200" /> ว่าง</span>
        <span className="flex items-center gap-1"><i className="inline-block h-2.5 w-2.5 rounded-sm bg-rose-400" /> ถูกจองแล้ว</span>
      </div>
    </div>
  );
}

export default function BookingPanel({ room, date, onDateChange, onClose, notify }) {
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    api(`/rooms/${room.id}/schedule?date=${date}`)
      .then((data) => active && setSchedule(data.bookings))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [room.id, date, reload]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api('/bookings', { method: 'POST', body: { roomId: room.id, title, date, startTime, endTime } });
      notify(`จอง ${room.name} วันที่ ${formatThaiDate(date)} เวลา ${startTime}–${endTime} น. สำเร็จ`);
      setTitle('');
      setLoading(true);
      setReload((n) => n + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card p-5">
      <div className="mb-4 flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">จองห้อง</p>
          <h3 className="text-lg font-bold text-slate-900">{room.name}</h3>
        </div>
        <button type="button" onClick={onClose} className="rounded p-1 text-slate-400 hover:bg-slate-100" aria-label="ปิด">
          <X size={18} />
        </button>
      </div>

      <label htmlFor="booking-date" className="label">วันที่</label>
      <div className="relative mb-4">
        <Calendar size={16} className="absolute left-3 top-2.5 text-slate-400" />
        <input
          id="booking-date"
          type="date"
          className="input pl-9"
          min={todayStr()}
          value={date}
          onChange={(e) => { setLoading(true); setError(''); onDateChange(e.target.value); }}
        />
      </div>

      <p className="label">ตารางวันที่ {formatThaiDate(date)}</p>
      <DayTimeline bookings={schedule} />

      <ul className="my-3 space-y-1 text-sm">
        {loading && <li className="text-slate-400">กำลังโหลดตาราง…</li>}
        {!loading && schedule.length === 0 && <li className="text-emerald-600">ว่างทั้งวัน</li>}
        {!loading && schedule.map((b) => (
          <li key={b.id} className="flex justify-between gap-2 rounded-md bg-slate-50 px-2 py-1">
            <span className="font-medium text-slate-700">{b.startTime}–{b.endTime}</span>
            <span className="truncate text-slate-500">{b.title} · {b.bookedBy}</span>
          </li>
        ))}
      </ul>

      <form onSubmit={handleSubmit} className="space-y-3 border-t border-slate-100 pt-4">
        <div>
          <label htmlFor="booking-title" className="label">หัวข้อการประชุม</label>
          <input
            id="booking-title"
            className="input"
            placeholder="เช่น ประชุมวางแผน Sprint"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            minLength={3}
            maxLength={100}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="booking-start" className="label">เริ่ม</label>
            <input id="booking-start" type="time" step="900" min={OPEN_TIME} max={CLOSE_TIME} className="input"
              value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
          </div>
          <div>
            <label htmlFor="booking-end" className="label">สิ้นสุด</label>
            <input id="booking-end" type="time" step="900" min={OPEN_TIME} max={CLOSE_TIME} className="input"
              value={endTime} onChange={(e) => setEndTime(e.target.value)} required />
          </div>
        </div>

        {error && <p role="alert" className="rounded-lg bg-red-50 p-2 text-sm text-red-600">{error}</p>}

        <button type="submit" className="btn w-full bg-emerald-600 text-white hover:bg-emerald-700" disabled={saving}>
          {saving ? 'กำลังจอง…' : 'ยืนยันการจอง'}
        </button>
        <p className="text-center text-xs text-slate-400">จองได้ช่วง {OPEN_TIME}–{CLOSE_TIME} น.</p>
      </form>
    </div>
  );
}
