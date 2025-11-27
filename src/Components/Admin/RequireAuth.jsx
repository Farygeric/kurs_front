import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './useAuth';

export default function RequireAuth() {
  const { user } = useAuth();
  const location = useLocation();

  if (user === null) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        Инициализация сессии...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}