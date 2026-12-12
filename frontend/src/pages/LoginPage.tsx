import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail, Sparkles } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { PageTransition } from '../components/ui/PageTransition';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ApiError } from '../lib/api';

export function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectFrom = (location.state as { from?: string } | null)?.from;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const signedInUser = await login(email.trim(), password);
      showToast(`Welcome back, ${signedInUser.fullName}.`, 'success');
      if (redirectFrom) {
        navigate(redirectFrom, { replace: true });
      } else {
        navigate(signedInUser.role === 'ADMIN' ? '/admin/products' : '/matcher', {
          replace: true,
        });
      }
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Unable to sign in. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <PageTransition className="mx-auto flex max-w-md flex-col justify-center px-4 py-16">
        <Card className="p-8 shadow-elevated">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-botanical text-fresh-lime shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <h1 className="font-display text-3xl font-bold text-midnight">Sign In</h1>
            <p className="mt-1.5 text-sm text-slate-muted">
              Access your saved product matches, routines, and care preferences.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-semibold text-midnight"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-muted" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-soft-border bg-white py-2.5 pl-10 pr-4 text-sm text-midnight focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-semibold text-midnight"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-muted" />
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-soft-border bg-white py-2.5 pl-10 pr-4 text-sm text-midnight focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              loading={submitting}
              className="w-full"
              size="lg"
            >
              Sign In
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-muted">
            New to RollOn Companion?{' '}
            <Link to="/register" className="font-semibold text-ocean hover:underline">
              Create an account
            </Link>
          </p>
        </Card>
      </PageTransition>
    </AppLayout>
  );
}
