import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '../lib/api';

const EMPTY_FORM = { name: '', building: '', floor: '1', capacity: '4', type: 'Small', equipment: '', description: '' };
const ROOM_TYPES = ['Small', 'Medium', 'Large', 'Boardroom'];

const toForm = (room) => ({
  name: room.name,
  building: room.building,
  floor: String(room.floor),
  capacity: String(room.capacity),
  type: room.type,
  equipment: room.equipment.join(', '),
  description: room.description,
});

/** หน้าผู้ดูแลระบบ: เพิ่ม แก้ไข และปิดใช้งานห้องประชุม */
export default function AdminRooms({ notify }) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadRooms = () => api('/rooms').then((data) => setRooms(data.rooms));

  useEffect(() => {
    loadRooms().catch((err) => notify(err.message, 'error'));
  }, [notify]);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const body = { ...form, floor: Number(form.floor), capacity: Number(form.capacity) };
      if (editingId) {
        await api(`/rooms/${editingId}`, { method: 'PUT', body });
        notify(`แก้ไข ${form.name} แล้ว`);
      } else {
        await api('/rooms', { method: 'POST', body });
        notify(`เพิ่ม ${form.name} แล้ว`);
      }
      resetForm();
      await loadRooms();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const deactivate = async (room) => {
    setConfirmId(null);
    try {
      await api(`/rooms/${room.id}`, { method: 'DELETE' });
      notify(`ปิดใช้งาน ${room.name} แล้ว`);
      if (editingId === room.id) resetForm();
      await loadRooms();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <section className="lg:col-span-3">
        <h2 className="mb-4 text-xl font-bold text-slate-900">ห้องประชุมทั้งหมด ({rooms.length})</h2>
        <div className="card divide-y divide-slate-100">
          {rooms.map((room) => (
            <div key={room.id} className="flex flex-wrap items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-900">{room.name} <span className="text-xs font-normal text-slate-400">({room.type})</span></p>
                <p className="text-sm text-slate-500">
                  อาคาร {room.building} ชั้น {room.floor} · {room.capacity} คน · {room.equipment.join(', ') || 'ไม่มีอุปกรณ์'}
                </p>
              </div>
              {confirmId === room.id ? (
                <div className="flex gap-2">
                  <button type="button" className="btn-ghost px-3 py-1.5" onClick={() => setConfirmId(null)}>ไม่ใช่</button>
                  <button type="button" className="btn bg-red-600 px-3 py-1.5 text-white hover:bg-red-700" onClick={() => deactivate(room)}>
                    ยืนยันปิดใช้งาน
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <button type="button" className="btn-ghost px-3 py-1.5" onClick={() => { setEditingId(room.id); setForm(toForm(room)); setError(''); }}>
                    <Pencil size={14} /> แก้ไข
                  </button>
                  <button type="button" className="btn-danger px-3 py-1.5" onClick={() => setConfirmId(room.id)}>
                    <Trash2 size={14} /> ปิดใช้งาน
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="lg:col-span-2">
        <form onSubmit={handleSubmit} className="card space-y-3 p-5 lg:sticky lg:top-32">
          <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            {editingId ? <><Pencil size={18} /> แก้ไขห้อง</> : <><Plus size={18} /> เพิ่มห้องใหม่</>}
          </h3>

          <div>
            <label htmlFor="room-name" className="label">ชื่อห้อง</label>
            <input id="room-name" className="input" value={form.name} onChange={update('name')} required maxLength={60} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="room-building" className="label">อาคาร</label>
              <input id="room-building" className="input" value={form.building} onChange={update('building')} required />
            </div>
            <div>
              <label htmlFor="room-floor" className="label">ชั้น</label>
              <input id="room-floor" type="number" min="0" className="input" value={form.floor} onChange={update('floor')} required />
            </div>
            <div>
              <label htmlFor="room-capacity" className="label">ความจุ</label>
              <input id="room-capacity" type="number" min="1" className="input" value={form.capacity} onChange={update('capacity')} required />
            </div>
          </div>
          <div>
            <label htmlFor="room-type" className="label">ประเภท</label>
            <select id="room-type" className="input" value={form.type} onChange={update('type')}>
              {ROOM_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="room-equipment" className="label">อุปกรณ์ (คั่นด้วยจุลภาค)</label>
            <input id="room-equipment" className="input" placeholder="Projector, Whiteboard" value={form.equipment} onChange={update('equipment')} />
          </div>
          <div>
            <label htmlFor="room-description" className="label">รายละเอียด</label>
            <textarea id="room-description" rows={2} className="input" value={form.description} onChange={update('description')} maxLength={300} />
          </div>

          {error && <p role="alert" className="rounded-lg bg-red-50 p-2 text-sm text-red-600">{error}</p>}

          <div className="flex gap-2">
            {editingId && <button type="button" className="btn-ghost flex-1" onClick={resetForm}>ยกเลิก</button>}
            <button type="submit" className="btn-primary flex-1" disabled={saving}>
              {saving ? 'กำลังบันทึก…' : editingId ? 'บันทึกการแก้ไข' : 'เพิ่มห้อง'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
