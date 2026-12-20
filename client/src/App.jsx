import Login from './components/Login';
import Dashboard from './components/Dashboard';
import { useAuth } from './context/AuthContext';

export default function App() {
  const { user, checking } = useAuth();

  if (checking) {
    return (
      <div className="flex h-screen items-center justify-center text-slate-400">กำลังโหลด…</div>
    );
  }

  return user ? <Dashboard /> : <Login />;
}
