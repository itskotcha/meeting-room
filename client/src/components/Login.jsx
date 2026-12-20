import { useState } from 'react';
import { CalendarCheck, Lock, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  { username: 'somchai', password: 'user1234', label: 'พนักงาน' },
  { username: 'admin', password: 'admin1234', label: 'ผู้ดูแลระบบ' },
];

export default function Login() {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-slate-100 p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white">
            <CalendarCheck size={26} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">RoomWise</h1>
          <p className="text-sm text-slate-500">ระบบจองห้องประชุม</p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4 p-6">
          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-2 text-center text-sm text-red-600">{error}</p>
          )}

          <div>
            <label htmlFor="username" className="label">ชื่อผู้ใช้</label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 text-slate-400" size={18} />
              <input
                id="username"
                className="input pl-10"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="label">รหัสผ่าน</label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 text-slate-400" size={18} />
              <input
                id="password"
                type="password"
                className="input pl-10"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'กำลังเข้าสู่ระบบ…' : 'เข้าสู่ระบบ'}
          </button>
        </form>

        <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-3 text-xs text-slate-500">
          <p className="mb-2 font-medium">บัญชีทดลอง (คลิกเพื่อกรอก)</p>
          <div className="flex gap-2">
            {DEMO_ACCOUNTS.map((a) => (
              <button
                key={a.username}
                type="button"
                className="btn-ghost flex-1 px-2 py-1.5 text-xs"
                onClick={() => { setUsername(a.username); setPassword(a.password); }}
              >
                {a.label}: {a.username}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
