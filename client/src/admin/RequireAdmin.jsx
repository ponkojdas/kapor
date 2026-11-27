import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function RequireAdmin() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="grid min-h-screen place-items-center">Checking access...</div>;
  if (user?.role !== 'admin') return <Navigate to="/admin/login" replace state={{ from: location }} />;
  return <Outlet />;
}
