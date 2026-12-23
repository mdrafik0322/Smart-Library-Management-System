import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppLayout   from '../layouts/AppLayout';
import AuthLayout  from '../layouts/AuthLayout';
import Login       from '../pages/Login';
import Dashboard   from '../pages/Dashboard';
import BookCatalog from '../pages/BookCatalog';
import IssueReturn from '../pages/IssueReturn';
import AdminPanel  from '../pages/AdminPanel';
import Profile     from '../pages/Profile';
import NotFound    from '../pages/NotFound';

function FullScreenLoader() {
  return (
    <div className="fixed inset-0 bg-ink-950 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-muted-fg text-sm font-body">Loading LibraTrack…</p>
      </div>
    </div>
  );
}

function ProtectedRoute({ children, roles = [] }) {
  const { isAuthenticated, isLoading, user } = useAuth();
  if (isLoading) return <FullScreenLoader />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles.length && !roles.includes(user?.role)) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
        </Route>

        <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/books"     element={<BookCatalog />} />
          <Route path="/profile"   element={<Profile />} />
          <Route path="/issue-return" element={
            <ProtectedRoute roles={['ADMIN','LIBRARIAN']}><IssueReturn /></ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute roles={['ADMIN']}><AdminPanel /></ProtectedRoute>
          } />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
