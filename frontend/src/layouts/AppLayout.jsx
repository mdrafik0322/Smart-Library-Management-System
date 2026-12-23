import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, BookOpen, ArrowLeftRight,
  ShieldCheck, User, LogOut, Menu, X, Bell, ChevronRight
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/dashboard',    icon: LayoutDashboard, label: 'Dashboard',    roles: ['ADMIN','LIBRARIAN','MEMBER'] },
  { to: '/books',        icon: BookOpen,         label: 'Book Catalog', roles: ['ADMIN','LIBRARIAN','MEMBER'] },
  { to: '/issue-return', icon: ArrowLeftRight,   label: 'Issue / Return', roles: ['ADMIN','LIBRARIAN'] },
  { to: '/admin',        icon: ShieldCheck,      label: 'Admin Panel',  roles: ['ADMIN'] },
  { to: '/profile',      icon: User,             label: 'My Profile',   roles: ['ADMIN','LIBRARIAN','MEMBER'] },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const visibleNav = NAV_ITEMS.filter(n => n.roles.includes(user?.role));
  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="flex h-screen bg-ink-950 overflow-hidden">
      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 glass flex flex-col
        border-r border-ink-700 transition-transform duration-300
        lg:relative lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-ink-700">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-gold-500 to-gold-600 flex items-center justify-center">
            <BookOpen size={16} className="text-ink-950" />
          </div>
          <div>
            <h1 className="font-display font-bold text-parchment-50 text-lg leading-none">LibraTrack</h1>
            <p className="text-xs text-muted-fg mt-0.5">Smart Library</p>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="ml-auto lg:hidden text-muted-fg hover:text-parchment-50">
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {visibleNav.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                transition-all duration-150 group
                ${isActive
                  ? 'bg-gold-500/15 text-gold-400 border border-gold-500/20'
                  : 'text-muted-fg hover:text-parchment-50 hover:bg-ink-700/50'
                }
              `}>
              <Icon size={17} />
              <span className="flex-1">{label}</span>
              <ChevronRight size={14} className="opacity-0 group-hover:opacity-50 transition-opacity" />
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div className="px-3 py-4 border-t border-ink-700">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-ink-700/50 cursor-pointer group">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sage-400 to-sage-600 flex items-center justify-center text-xs font-bold text-white">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-parchment-100 truncate">{user?.name}</p>
              <p className="text-xs text-muted-fg capitalize">{user?.role?.toLowerCase()}</p>
            </div>
            <button onClick={handleLogout} title="Logout"
              className="text-muted-fg hover:text-crimson-400 transition-colors opacity-0 group-hover:opacity-100">
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-ink-950/60 backdrop-blur-sm z-40 lg:hidden" />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="glass border-b border-ink-700 px-4 lg:px-6 py-3.5 flex items-center gap-4 z-30">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-muted-fg hover:text-parchment-50">
            <Menu size={20} />
          </button>
          <div className="flex-1" />
          <button className="relative text-muted-fg hover:text-parchment-50 transition-colors p-1.5">
            <Bell size={18} />
            <span className="absolute top-0 right-0 w-2 h-2 rounded-full bg-crimson-500 border border-ink-950" />
          </button>
          <div className="w-px h-5 bg-ink-700" />
          <span className="text-sm text-muted-fg hidden sm:block">{user?.email}</span>
        </header>
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
