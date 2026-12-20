import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { isUpcoming } from '../lib/time';
import BookingList from './BookingList';

export default function MyBookings({ notify }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPast, setShowPast] = useState(false);

  useEffect(() => {
    api('/bookings')
      .then((data) => setBookings(data.bookings))
      .catch((err) => notify(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [notify]);

  const cancel = async (booking) => {
    try {
      await api(`/bookings/${booking.id}`, { method: 'DELETE' });
      setBookings((list) => list.filter((b) => b.id !== booking.id));
      notify(`ยกเลิก “${booking.title}” แล้ว`);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  // การจองที่จะถึง เรียงจากใกล้ไปไกล / ที่ผ่านไปแล้ว เรียงจากล่าสุด
  const upcoming = bookings.filter((b) => isUpcoming(b))
    .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`));
  const past = bookings.filter((b) => !isUpcoming(b));

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900">การจองของฉัน</h2>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input type="checkbox" checked={showPast} onChange={(e) => setShowPast(e.target.checked)} />
          แสดงที่ผ่านไปแล้ว ({past.length})
        </label>
      </div>

      {loading ? (
        <p className="text-sm text-slate-400">กำลังโหลด…</p>
      ) : (
        <BookingList
          bookings={showPast ? [...upcoming, ...past] : upcoming}
          onCancel={cancel}
          emptyText="ยังไม่มีการจองที่จะถึง ไปที่แท็บ “จองห้อง” เพื่อเริ่มจอง"
        />
      )}
    </section>
  );
}
