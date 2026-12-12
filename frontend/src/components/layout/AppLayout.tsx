import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Bookmark, Droplets, Menu, ShieldCheck, UserCircle, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/matcher', label: 'Smart Matcher' },
  { to: '/routine', label: 'Care Routine' },
  { to: '/explorer', label: 'Product Explorer' },
  { to: '/compare', label: 'Compare' },
  { to: '/knowledge', label: 'Knowledge Hub' },
  { to: '/saved', label: 'Saved' },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen flex-col bg-soft-ivory text-midnight">
      {/* Botanical Blue Primary Navigation (Deep Botanical Green #123B35) */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-botanical text-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-fresh-lime text-botanical">
              <Droplets className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="block font-display text-base font-bold tracking-tight text-white">
                RollOn Companion
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-fresh-lime">
                Botanical Care
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 whitespace-nowrap xl:flex">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-ocean text-white shadow-sm'
                      : 'text-white/85 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden shrink-0 items-center gap-2 whitespace-nowrap xl:flex">
            {user?.role === 'ADMIN' && (
              <button
                type="button"
                onClick={() => navigate('/admin/products')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-fresh-lime" />
                Catalog
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/account')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/15"
            >
              <UserCircle className="h-3.5 w-3.5 text-fresh-lime" />
              {user ? user.fullName.split(' ')[0] : 'My Account'}
            </button>
            <Button size="sm" variant="primary" onClick={() => navigate('/matcher')}>
              Find My Match
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="rounded-xl border border-white/20 bg-white/10 p-2 text-white hover:bg-white/20 xl:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-white/10 bg-botanical-dark px-4 py-4 xl:hidden">
            <div className="grid gap-1.5 sm:grid-cols-2">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                      isActive
                        ? 'bg-ocean text-white'
                        : 'text-white/90 hover:bg-white/10'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <NavLink
                to="/account"
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                    isActive
                      ? 'bg-ocean text-white'
                      : 'text-white/90 hover:bg-white/10'
                  }`
                }
              >
                My Account
              </NavLink>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
              <Button
                size="sm"
                variant="lime"
                onClick={() => {
                  setMobileOpen(false);
                  navigate('/matcher');
                }}
              >
                Smart Product Matcher
              </Button>
              {user && (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-xl border border-white/20 px-3.5 py-2 text-xs font-semibold text-white"
                >
                  Sign Out
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Deep Botanical Green Footer (#123B35) */}
      <footer className="border-t border-botanical-light bg-botanical py-12 text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-4 sm:px-6 md:flex-row lg:px-8">
          <div className="max-w-md">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-fresh-lime text-botanical">
                <Droplets className="h-4 w-4" />
              </div>
              <span className="font-display text-lg font-bold text-white">
                RollOn Companion
              </span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-white/75">
              Smart Underarm Care Assistant combining botanical wellness and transparent skincare
              science—helping you match compatible products, follow personalised daily routines,
              and make informed care choices.
            </p>
          </div>

          <div className="flex flex-wrap gap-10 text-xs text-white/85">
            <div className="space-y-2">
              <p className="font-bold uppercase tracking-wider text-fresh-lime">Core Solutions</p>
              <div className="flex flex-col gap-1.5">
                <Link to="/matcher" className="hover:text-fresh-lime">Smart Product Matcher</Link>
                <Link to="/routine" className="hover:text-fresh-lime">Personalised Care Routine</Link>
                <Link to="/explorer" className="hover:text-fresh-lime">Product Explorer</Link>
                <Link to="/compare" className="hover:text-fresh-lime">Product Comparison</Link>
              </div>
            </div>
            <div className="space-y-2">
              <p className="font-bold uppercase tracking-wider text-fresh-lime">Resources</p>
              <div className="flex flex-col gap-1.5">
                <Link to="/knowledge" className="hover:text-fresh-lime">Knowledge Hub</Link>
                <Link to="/saved" className="inline-flex items-center gap-1 hover:text-fresh-lime">
                  <Bookmark className="h-3 w-3 text-fresh-lime" /> Saved Products
                </Link>
                <Link to="/account" className="hover:text-fresh-lime">My Account</Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
