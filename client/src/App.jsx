import Login from './components/Login';
import Dashboard from './components/Dashboard';
import { useAuth } from './context/AuthContext';

function App() {
  const { user } = useAuth();

  return (
    // ถ้ามี user ให้แสดง Dashboard, ถ้าไม่มีให้แสดง Login
    user ? <Dashboard /> : <Login />
  );
}

export default App;