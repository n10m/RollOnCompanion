import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { PackageCheck, ShieldCheck, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const adminNav = [
  { to: '/admin/products', label: 'Product Catalog', icon: PackageCheck, end: true },
  { to: '/', label: 'View Customer App', icon: ShieldCheck },
];

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-botanical p-5 text-white">
      <div>
        <Link to="/admin/products" className="mb-8 flex items-center gap-2.5 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-fresh-lime">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-lg font-bold leading-none text-white">
              RollOn Admin
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-fresh-lime/90">
              Product Catalog
            </p>
          </div>
        </Link>

        <nav className="space-y-1.5">
          {adminNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-ocean text-white shadow-sm'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="space-y-3 border-t border-white/15 pt-4">
        <div className="rounded-xl bg-white/10 px-3.5 py-2.5">
          <p className="truncate text-xs font-semibold text-white">{user?.fullName}</p>
          <p className="truncate text-[11px] text-white/70">{user?.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-medium text-white/75 transition-colors hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-soft-ivory lg:flex">
      <aside className="hidden w-72 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      <div className="sticky top-0 z-30 flex items-center justify-between bg-botanical px-4 py-3 text-white lg:hidden">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-fresh-lime" />
          <span className="font-display text-lg font-bold">RollOn Admin</span>
        </div>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open admin menu"
          className="rounded-xl p-2 hover:bg-white/10"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-midnight/50"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 w-72">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close admin menu"
              className="absolute right-3 top-4 z-20 rounded-lg p-1.5 text-white hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 lg:px-10">
        {children}
      </main>
    </div>
  );
}
