import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  LayoutDashboard, Users, Upload, RefreshCw, History,
  Shield, Link2, FileText, Building2, LogOut, Menu, UserSearch,
  ChevronsUpDown, ShieldCheck, FolderOpen
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCustomer } from '../context/CustomerContext';
import TenantSelectorModal from '../components/TenantSelectorModal';

const NAV = [
  { to: '/dashboard',    icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/employees',    icon: Users,           label: 'Employees' },
  { to: '/upload',       icon: Upload,          label: 'Upload Excel' },
  { to: '/uploads',      icon: FolderOpen,      label: 'Upload History' },
  { to: '/sync/preview', icon: RefreshCw,       label: 'Sync Preview' },
  { to: '/sync/history', icon: History,         label: 'Sync History' },
  { to: '/rules',        icon: Shield,          label: 'Group Rules' },
  { to: '/entra',        icon: Link2,           label: 'Entra Connection' },
  { to: '/entra/users',  icon: UserSearch,      label: 'Entra Users' },
  { to: '/audit',        icon: FileText,        label: 'Audit Logs' },
];

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const { tenants, selected, select } = useCustomer();
  const [showTenantPicker, setShowTenantPicker] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const Sidebar = () => (
    <aside className="flex flex-col h-full bg-slate-900 text-slate-100">
      {/* Logo */}
      <div className="px-5 py-5 flex items-center gap-2 border-b border-slate-800">
        <span className="bg-blue-500 text-white rounded-lg w-8 h-8 flex items-center justify-center font-black text-sm">S</span>
        <span className="font-bold text-white text-lg">Sync Bridge</span>
      </div>

      {/* Active tenant + switcher */}
      <div className="px-3 py-3 border-b border-slate-800">
        <p className="text-xs text-slate-500 px-2 mb-1.5 uppercase tracking-wider">Tenant</p>
        <button
          onClick={() => tenants.length > 1 && setShowTenantPicker(true)}
          className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm transition-colors
            ${tenants.length > 1 ? 'hover:bg-slate-800 cursor-pointer' : 'cursor-default'}`}
        >
          <div className="w-6 h-6 rounded bg-blue-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
            {selected?.name?.[0]?.toUpperCase() || '?'}
          </div>
          <span className="truncate text-slate-200 flex-1 text-left">{selected?.name || 'No tenant selected'}</span>
          {tenants.length > 1 && <ChevronsUpDown size={13} className="text-slate-500 shrink-0" />}
        </button>
        {tenants.length > 1 && (
          <p className="text-xs text-slate-600 px-3 mt-1">{tenants.length} tenants available</p>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors
              ${isActive ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'}`
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}

        {/* Admin console — superadmin only */}
        {user?.role === 'superadmin' && (
          <>
            <div className="mt-3 mb-1 px-3">
              <p className="text-xs text-slate-600 uppercase tracking-wider">Admin</p>
            </div>
            <NavLink
              to="/admin"
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors
                ${isActive ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'}`
              }
            >
              <ShieldCheck size={16} />
              Admin Console
            </NavLink>
          </>
        )}
      </nav>

      {/* User footer */}
      <div className="px-3 py-3 border-t border-slate-800">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold text-white">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-slate-200 truncate">{user?.name}</p>
            <p className="text-xs text-slate-500 truncate">{user?.role}</p>
          </div>
          <button onClick={handleLogout} className="text-slate-500 hover:text-red-400 transition-colors" title="Logout">
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <div className="hidden md:flex w-56 shrink-0 flex-col"><Sidebar /></div>

      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          <div className="w-56 flex flex-col"><Sidebar /></div>
          <div className="flex-1 bg-black/50" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <div className="md:hidden flex items-center gap-3 px-4 py-3 bg-white border-b border-gray-200">
          <button onClick={() => setSidebarOpen(true)} className="text-gray-600"><Menu size={20} /></button>
          <span className="font-semibold text-gray-900">Sync Bridge</span>
          {selected && <span className="text-xs text-gray-400 ml-auto">{selected.name}</span>}
        </div>
        <main className="flex-1 overflow-y-auto p-6"><Outlet /></main>
      </div>

      {/* Tenant switcher modal */}
      {showTenantPicker && (
        <TenantSelectorModal
          tenants={tenants}
          title="Switch tenant"
          onSelect={(t) => { select(t); setShowTenantPicker(false); }}
        />
      )}
    </div>
  );
}
