import { useCallback, useEffect, useState } from 'react';
import { CalendarCheck, ClipboardList, DoorOpen, LogOut, Settings, ListChecks } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Notice from './Notice';
import RoomBrowser from './RoomBrowser';
import MyBookings from './MyBookings';
import AdminRooms from './AdminRooms';
import AllBookings from './AllBookings';

const TABS = [
  { id: 'rooms', label: 'จองห้อง', icon: DoorOpen },
  { id: 'mine', label: 'การจองของฉัน', icon: ClipboardList },
  { id: 'admin-rooms', label: 'จัดการห้อง', icon: Settings, adminOnly: true },
  { id: 'all', label: 'การจองทั้งหมด', icon: ListChecks, adminOnly: true },
];

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [tab, setTab] = useState('rooms');
  const [notice, setNotice] = useState(null);

  const notify = useCallback((message, type = 'success') => setNotice({ message, type }), []);

  // ซ่อนแถบแจ้งเตือนเองหลัง 4 วินาที
  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  const tabs = TABS.filter((t) => !t.adminOnly || user.role === 'admin');

  return (
    <div className="min-h-screen pb-16">
      <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2 font-bold text-blue-700">
            <CalendarCheck size={22} /> RoomWise
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-slate-600 sm:inline">
              {user.displayName}
              {user.role === 'admin' && (
                <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-700">Admin</span>
              )}
            </span>
            <button type="button" onClick={logout} className="btn-danger px-3 py-1.5">
              <LogOut size={16} /> ออกจากระบบ
            </button>
          </div>
        </div>

        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4" aria-label="เมนูหลัก">
          {tabs.map(({ id, label, icon }) => {
            const Icon = icon;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                aria-current={tab === id ? 'page' : undefined}
                className={`flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm font-medium transition ${
                  tab === id ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon size={16} /> {label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-6">
        {tab === 'rooms' && <RoomBrowser notify={notify} />}
        {tab === 'mine' && <MyBookings notify={notify} />}
        {tab === 'admin-rooms' && <AdminRooms notify={notify} />}
        {tab === 'all' && <AllBookings notify={notify} />}
      </main>

      <Notice notice={notice} onClose={() => setNotice(null)} />
    </div>
  );
}
