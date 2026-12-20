import { useState } from 'react';
import { Clock, MapPin, User } from 'lucide-react';
import { formatThaiDate, isUpcoming } from '../lib/time';

/** รายการการจอง ใช้ร่วมกันทั้งหน้า "การจองของฉัน" และ "การจองทั้งหมด" */
export default function BookingList({ bookings, onCancel, showBooker = false, emptyText }) {
  const [confirmId, setConfirmId] = useState(null);

  if (bookings.length === 0) {
    return <p className="card p-6 text-center text-sm text-slate-500">{emptyText}</p>;
  }

  return (
    <ul className="space-y-3">
      {bookings.map((b) => {
        const upcoming = isUpcoming(b);
        return (
          <li key={b.id} className={`card flex flex-wrap items-center gap-4 p-4 ${upcoming ? '' : 'opacity-60'}`}>
            <div className="w-20 shrink-0 rounded-lg bg-blue-50 p-2 text-center text-blue-700">
              <div className="text-xs">{formatThaiDate(b.date).split(' ')[0]}</div>
              <div className="text-xl font-bold leading-tight">{Number(b.date.slice(8))}</div>
              <div className="text-xs">{formatThaiDate(b.date).split(' ').slice(2).join(' ')}</div>
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-semibold text-slate-900">{b.title}</p>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
                <span className="flex items-center gap-1"><Clock size={14} /> {b.startTime}–{b.endTime} น.</span>
                <span className="flex items-center gap-1"><MapPin size={14} /> {b.roomName} · {b.location}</span>
                {showBooker && <span className="flex items-center gap-1"><User size={14} /> {b.bookedBy}</span>}
              </div>
            </div>

            {upcoming ? (
              confirmId === b.id ? (
                <div className="flex gap-2">
                  <button type="button" className="btn-ghost px-3 py-1.5" onClick={() => setConfirmId(null)}>ไม่ใช่</button>
                  <button
                    type="button"
                    className="btn px-3 py-1.5 bg-red-600 text-white hover:bg-red-700"
                    onClick={() => { setConfirmId(null); onCancel(b); }}
                  >
                    ยืนยันยกเลิก
                  </button>
                </div>
              ) : (
                <button type="button" className="btn-danger px-3 py-1.5" onClick={() => setConfirmId(b.id)}>
                  ยกเลิกการจอง
                </button>
              )
            ) : (
              <span className="text-xs text-slate-400">ผ่านไปแล้ว</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
