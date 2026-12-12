import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardCheck,
  BookOpen,
  CalendarHeart,
  MessageSquarePlus,
  Leaf,
  LogOut,
  Menu,
  X,
  UserCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/assessment', label: 'My Assessment', icon: ClipboardCheck },
  { to: '/app/guide', label: 'Product Guide', icon: BookOpen },
  { to: '/app/tracker', label: 'Experience Tracker', icon: CalendarHeart },
  { to: '/app/feedback', label: 'Feedback Centre', icon: MessageSquarePlus },
];

export function CustomerLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        <Link to="/" className="mb-8 flex items-center gap-2.5 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-white">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <p className="font-serif text-lg font-semibold leading-none text-forest">
              RollOn Companion
            </p>
            <p className="mt-0.5 text-[11px] uppercase tracking-wider text-muted">
              Personal Care Studio
            </p>
          </div>
        </Link>

        <nav className="space-y-1.5">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-forest text-white shadow-sm'
                    : 'text-charcoal-soft hover:bg-sage-soft/70 hover:text-forest'
                }`
              }
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="space-y-3 border-t border-beige pt-4">
        <div className="flex items-center gap-3 rounded-xl bg-ivory-warm px-3 py-2.5">
          <UserCircle className="h-7 w-7 shrink-0 text-forest" />
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-charcoal">{user?.fullName}</p>
            <p className="truncate text-[11px] text-muted">{user?.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-medium text-charcoal-soft transition-colors hover:bg-red-50 hover:text-red-800"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ivory lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-68 shrink-0 border-r border-beige bg-white lg:block lg:w-72">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {/* Mobile Header */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-beige bg-white px-4 py-3 lg:hidden">
        <Link to="/app" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest text-white">
            <Leaf className="h-4 w-4" />
          </div>
          <span className="font-serif text-lg font-semibold text-forest">RollOn Companion</span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open menu"
          className="rounded-xl p-2 text-forest hover:bg-ivory"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-charcoal/40"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 w-72 bg-white shadow-elevated">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close menu"
              className="absolute right-3 top-4 rounded-lg p-1.5 text-muted hover:bg-ivory"
            >
              <X className="h-5 w-5" />
            </button>
            {navContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6 lg:px-10">
          {children}
        </main>
        <footer className="border-t border-beige bg-ivory-warm/70 px-6 py-4 text-center text-xs text-muted">
          RollOn Companion offers cosmetic product guidance and experience tracking only — never medical diagnosis or guaranteed treatment outcomes.
        </footer>
      </div>
    </div>
  );
}
