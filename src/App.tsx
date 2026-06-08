import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ClientDashboard from './pages/ClientDashboard';
import AdminDashboard from './pages/AdminDashboard';
import PendingPage from './pages/PendingPage';

function ProtectedRoute({ children, adminOnly = false }: { children: React.ReactNode; adminOnly?: boolean }) {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-obsidian-400 text-sm font-mono">Загрузка...</span>
        </div>
      </div>
    );
  }

  // if (!user) return <Navigate to="/login" replace />;

  // if (adminOnly && !profile?.is_admin) return <Navigate to="/dashboard" replace />;

if (!user) return <Navigate to="/login" replace />;

if (adminOnly && !profile?.is_admin)
  return <Navigate to="/dashboard" replace />;

if (
  !adminOnly &&
  !profile?.is_admin &&
  !profile?.price_group_id
) {
  return <Navigate to="/pending" replace />;
}

return <>{children}</>;

  // return <>{children}</>;
}

export default function App() {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-obsidian-950">
        <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={!user ? <LoginPage /> : <Navigate to={profile?.is_admin ? '/admin' : '/dashboard'} />} />
      <Route path="/register" element={!user ? <RegisterPage /> : <Navigate to="/dashboard" />} />
      {/* <Route path="/pending" element={user ? <PendingPage /> : <Navigate to="/login" />} /> */}
      <Route
  path="/pending"
  element={
    !user
      ? <Navigate to="/login" />
      : profile?.is_admin
        ? <Navigate to="/admin" />
        : <PendingPage />
  }
/>


      <Route path="/dashboard" element={
        <ProtectedRoute>
          <ClientDashboard />
        </ProtectedRoute>
      } />

      <Route path="/admin/*" element={
        <ProtectedRoute adminOnly>
          <AdminDashboard />
        </ProtectedRoute>
      } />

      <Route path="/" element={
        <Navigate to={user ? (profile?.is_admin ? '/admin' : '/dashboard') : '/login'} />
      } />
    </Routes>
  );
}
