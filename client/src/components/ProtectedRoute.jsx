import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loading } from './Cards';

// <ProtectedRoute roles={['admin','superadmin']}> ... </ProtectedRoute>
// (UI guard only - the backend enforces every permission)
export default function ProtectedRoute({ roles, children }) {
  const { user, loading, dashboardFor } = useAuth();
  const loc = useLocation();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={dashboardFor(user)} replace />;
  return children;
}
