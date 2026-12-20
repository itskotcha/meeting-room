import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import BookingList from './BookingList';

/** หน้าผู้ดูแลระบบ: ดูและยกเลิกการจองของทุกคน กรองตามวันที่ได้ */
export default function AllBookings({ notify }) {
  const [bookings, setBookings] = useState([]);
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const query = date ? `&date=${date}` : '';
    api(`/bookings?scope=all${query}`)
      .then((data) => setBookings(data.bookings))
      .catch((err) => notify(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [date, notify]);

  const cancel = async (booking) => {
    try {
      await api(`/bookings/${booking.id}`, { method: 'DELETE' });
      setBookings((list) => list.filter((b) => b.id !== booking.id));
      notify(`ยกเลิกการจองของ ${booking.bookedBy} แล้ว`);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-900">การจองทั้งหมด ({bookings.length})</h2>
        <div className="flex items-center gap-2">
          <input
            type="date"
            className="input w-auto"
            aria-label="กรองตามวันที่"
            value={date}
            onChange={(e) => { setLoading(true); setDate(e.target.value); }}
          />
          {date && (
            <button type="button" className="btn-ghost px-3 py-2" onClick={() => { setLoading(true); setDate(''); }}>
              ล้าง
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-slate-400">กำลังโหลด…</p>
      ) : (
        <BookingList bookings={bookings} onCancel={cancel} showBooker emptyText="ไม่มีการจองในช่วงที่เลือก" />
      )}
    </section>
  );
}
