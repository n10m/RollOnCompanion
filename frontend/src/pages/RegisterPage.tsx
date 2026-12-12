import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, Sparkles, User } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { PageTransition } from '../components/ui/PageTransition';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ApiError } from '../lib/api';

export function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Password must be at least 8 characters and include a letter and a number.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register(fullName.trim(), email.trim(), password);
      showToast('Account created! Find your personalised product match.', 'success');
      navigate('/matcher', { replace: true });
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Unable to register. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <PageTransition className="mx-auto flex max-w-md flex-col justify-center px-4 py-14">
        <Card className="p-8 shadow-elevated">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-botanical text-fresh-lime shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <h1 className="font-display text-3xl font-bold text-midnight">
              Create Your Account
            </h1>
            <p className="mt-1.5 text-sm text-slate-muted">
              Save your personalised product matches, daily routines, and saved items.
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
                htmlFor="reg-name"
                className="mb-1.5 block text-xs font-semibold text-midnight"
              >
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-muted" />
                <input
                  id="reg-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-soft-border bg-white py-2.5 pl-10 pr-4 text-sm text-midnight focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="mb-1.5 block text-xs font-semibold text-midnight"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-muted" />
                <input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-soft-border bg-white py-2.5 pl-10 pr-4 text-sm text-midnight focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="mb-1.5 block text-xs font-semibold text-midnight"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-muted" />
                <input
                  id="reg-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 chars with letter & number"
                  className="w-full rounded-xl border border-soft-border bg-white py-2.5 pl-10 pr-4 text-sm text-midnight focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-confirm"
                className="mb-1.5 block text-xs font-semibold text-midnight"
              >
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-muted" />
                <input
                  id="reg-confirm"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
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
              Create Account &amp; Find Matches
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-ocean hover:underline">
              Sign in
            </Link>
          </p>
        </Card>
      </PageTransition>
    </AppLayout>
  );
}
