import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';

export function PublicNavbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-beige bg-ivory/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-white">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <span className="font-serif text-xl font-semibold tracking-tight text-forest">
              RollOn Companion
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-5 whitespace-nowrap text-sm font-medium text-charcoal-soft lg:flex lg:gap-7">
          <a href="/#how-it-works" className="transition-colors hover:text-forest">
            How It Works
          </a>
          <Link to="/guide" className="transition-colors hover:text-forest">
            Product Guide
          </Link>
          <a href="/#experience" className="transition-colors hover:text-forest">
            Experience Insights
          </a>
          <a href="/#faq" className="transition-colors hover:text-forest">
            FAQ
          </a>
        </nav>

        <div className="hidden items-center gap-3 whitespace-nowrap lg:flex">
          {user ? (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(user.role === 'ADMIN' ? '/admin' : '/app')}
              >
                {user.role === 'ADMIN' ? 'Admin Portal' : 'My Dashboard'}
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                Sign Out
              </Button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3 py-2 text-sm font-medium text-charcoal-soft transition-colors hover:text-forest"
              >
                Sign In
              </Link>
              <Button size="sm" onClick={() => navigate('/register')}>
                Start Assessment
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="rounded-xl p-2 text-forest hover:bg-beige/60 lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-beige bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium text-charcoal-soft">
            <a
              href="/#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2 hover:bg-ivory"
            >
              How It Works
            </a>
            <Link
              to="/guide"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2 hover:bg-ivory"
            >
              Product Guide
            </Link>
            <a
              href="/#faq"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2 hover:bg-ivory"
            >
              FAQ
            </a>
            <div className="mt-2 flex flex-col gap-2 border-t border-beige pt-3">
              {user ? (
                <>
                  <Button
                    onClick={() => {
                      setMobileOpen(false);
                      navigate(user.role === 'ADMIN' ? '/admin' : '/app');
                    }}
                  >
                    {user.role === 'ADMIN' ? 'Admin Portal' : 'My Dashboard'}
                  </Button>
                  <Button variant="outline" onClick={handleLogout}>
                    Sign Out
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setMobileOpen(false);
                      navigate('/login');
                    }}
                  >
                    Sign In
                  </Button>
                  <Button
                    onClick={() => {
                      setMobileOpen(false);
                      navigate('/register');
                    }}
                  >
                    Start Assessment
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
