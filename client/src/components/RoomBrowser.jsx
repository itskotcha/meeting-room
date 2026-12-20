import { useEffect, useState } from 'react';
import { MapPin, Monitor, Search, Users } from 'lucide-react';
import { api } from '../lib/api';
import { todayStr } from '../lib/time';
import BookingPanel from './BookingPanel';

const TYPE_COLORS = {
  Small: 'bg-sky-100 text-sky-700',
  Medium: 'bg-violet-100 text-violet-700',
  Large: 'bg-emerald-100 text-emerald-700',
  Boardroom: 'bg-amber-100 text-amber-700',
};

export default function RoomBrowser({ notify }) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [minCapacity, setMinCapacity] = useState('');
  const [date, setDate] = useState(todayStr());
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (minCapacity) params.set('minCapacity', minCapacity);

    // หน่วงเวลาเล็กน้อยระหว่างพิมพ์ค้นหา จะได้ไม่ยิง API ทุกตัวอักษร
    const timer = setTimeout(() => {
      api(`/rooms?${params}`)
        .then((data) => { setRooms(data.rooms); setError(''); })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(timer);
  }, [query, minCapacity]);

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <section className="space-y-4 lg:col-span-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-xl font-bold text-slate-900">เลือกห้องประชุม</h2>
          <div className="flex w-full gap-2 sm:w-auto">
            <div className="relative flex-1 sm:w-56">
              <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
              <input
                className="input pl-9"
                placeholder="ค้นหาชื่อห้อง/อุปกรณ์"
                aria-label="ค้นหาห้อง"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select
              className="input w-auto"
              aria-label="จำนวนคนขั้นต่ำ"
              value={minCapacity}
              onChange={(e) => setMinCapacity(e.target.value)}
            >
              <option value="">ทุกขนาด</option>
              <option value="5">5 คนขึ้นไป</option>
              <option value="10">10 คนขึ้นไป</option>
              <option value="20">20 คนขึ้นไป</option>
            </select>
          </div>
        </div>

        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}
        {loading && <p className="text-sm text-slate-400">กำลังโหลดรายการห้อง…</p>}
        {!loading && !error && rooms.length === 0 && (
          <p className="card p-6 text-center text-sm text-slate-500">ไม่พบห้องที่ตรงกับเงื่อนไข</p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          {rooms.map((room) => (
            <article
              key={room.id}
              className={`card flex flex-col p-5 transition hover:shadow-md ${
                selected?.id === room.id ? 'ring-2 ring-blue-500' : ''
              }`}
            >
              <div className="mb-2 flex items-start justify-between gap-2">
                <h3 className="font-bold text-slate-900">{room.name}</h3>
                <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${TYPE_COLORS[room.type] ?? 'bg-slate-100 text-slate-600'}`}>
                  {room.type}
                </span>
              </div>
              <p className="mb-3 text-sm text-slate-500">{room.description}</p>
              <ul className="mb-4 space-y-1.5 text-sm text-slate-600">
                <li className="flex items-center gap-2"><MapPin size={15} className="text-slate-400" /> อาคาร {room.building} ชั้น {room.floor}</li>
                <li className="flex items-center gap-2"><Users size={15} className="text-slate-400" /> {room.capacity} คน</li>
                <li className="flex items-center gap-2"><Monitor size={15} className="text-slate-400" /> {room.equipment.join(', ') || '-'}</li>
              </ul>
              <button type="button" className="btn-primary mt-auto" onClick={() => setSelected(room)}>
                {selected?.id === room.id ? 'กำลังเลือกห้องนี้' : 'ดูเวลาว่าง / จอง'}
              </button>
            </article>
          ))}
        </div>
      </section>

      <aside className="lg:col-span-2">
        <div className="lg:sticky lg:top-32">
          {selected ? (
            <BookingPanel
              room={selected}
              date={date}
              onDateChange={setDate}
              onClose={() => setSelected(null)}
              notify={notify}
            />
          ) : (
            <div className="rounded-2xl border border-blue-100 bg-blue-50 p-6 text-center text-blue-800">
              <p className="font-medium">เลือกห้องเพื่อดูเวลาว่างและจอง</p>
              <p className="mt-1 text-sm text-blue-600">กดปุ่ม “ดูเวลาว่าง / จอง” ที่การ์ดห้อง</p>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
