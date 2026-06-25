import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import AuthLayout from '../layouts/AuthLayout';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Dashboard from '../pages/Dashboard';
import Employees from '../pages/Employees';
import UploadExcel from '../pages/UploadExcel';
import SyncPreview from '../pages/SyncPreview';
import SyncHistory from '../pages/SyncHistory';
import GroupRules from '../pages/GroupRules';
import EntraConnection from '../pages/EntraConnection';
import AdminConsole from '../pages/AdminConsole';
import EntraUsers from '../pages/EntraUsers';
import AuditLogs from '../pages/AuditLogs';
import UploadHistory from '../pages/UploadHistory';
import Loader from '../components/Loader';

function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loader fullScreen />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route
        element={
          <RequireAuth>
            <DashboardLayout />
          </RequireAuth>
        }
      >
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/employees" element={<Employees />} />
        <Route path="/upload" element={<UploadExcel />} />
        <Route path="/sync/preview" element={<SyncPreview />} />
        <Route path="/sync/history" element={<SyncHistory />} />
        <Route path="/rules" element={<GroupRules />} />
        <Route path="/entra" element={<EntraConnection />} />
        <Route path="/entra/users" element={<EntraUsers />} />
        <Route path="/audit" element={<AuditLogs />} />
        <Route path="/uploads" element={<UploadHistory />} />
        <Route path="/admin" element={<AdminConsole />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
