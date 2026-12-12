import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Lock,
  LogOut,
  Mail,
  ShieldCheck,
  User as UserIcon,
  UserCircle,
} from 'lucide-react';
import { apiRequest, ApiError } from '../../lib/api';
import { User } from '../../types';
import { AppLayout } from '../../components/layout/AppLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { PageTransition } from '../../components/ui/PageTransition';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export function AccountPage() {
  const { user, loading: authLoading, login, register, logout, refreshUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  // Auth form state when logged out
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Profile state when logged in
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [fullName, setFullName] = useState('');
  const [skinSensitivity, setSkinSensitivity] = useState('Mildly Sensitive');
  const [fragrancePreference, setFragrancePreference] = useState('Mild');
  const [preferredProductType, setPreferredProductType] = useState(
    'Cosmetic Deodorant Roll-On'
  );
  const [activityLevel, setActivityLevel] = useState('Moderate');
  const [routineTiming, setRoutineTiming] = useState('Morning');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoadingProfile(false);
      return;
    }
    let active = true;
    (async () => {
      try {
        const res = await apiRequest<{ user: User }>('/profile');
        if (!active) return;
        const u = res.user;
        setFullName(u.fullName);
        setSkinSensitivity(u.profile?.skinSensitivity || 'Mildly Sensitive');
        setFragrancePreference(u.profile?.fragrancePreference || 'Mild');
        setPreferredProductType(
          u.profile?.preferredProductType || 'Cosmetic Deodorant Roll-On'
        );
        setActivityLevel(u.profile?.activityLevel || 'Moderate');
        setRoutineTiming(u.profile?.routineTiming || 'Morning');
        setNotes(u.profile?.notes || '');
      } catch (err) {
        if (active) {
          showToast(
            err instanceof Error ? err.message : 'Unable to load account details.',
            'error'
          );
        }
      } finally {
        if (active) setLoadingProfile(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [authLoading, user]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      if (authTab === 'login') {
        const signedIn = await login(authEmail.trim(), authPassword);
        showToast(`Welcome back, ${signedIn.fullName}.`, 'success');
      } else {
        if (authName.trim().length < 2) {
          setAuthError('Full name must be at least 2 characters.');
          setAuthSubmitting(false);
          return;
        }
        await register(authName.trim(), authEmail.trim(), authPassword);
        showToast(
          'Account created! Your matches and routines will sync to your account.',
          'success'
        );
      }
    } catch (err) {
      setAuthError(
        err instanceof ApiError
          ? err.message
          : 'Authentication failed. Please check details.'
      );
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      showToast('Please enter at least 2 characters for your name.', 'error');
      return;
    }
    setSavingProfile(true);
    try {
      await apiRequest('/profile', {
        method: 'PUT',
        body: JSON.stringify({
          fullName: fullName.trim(),
          skinSensitivity,
          fragrancePreference,
          preferredProductType,
          activityLevel,
          routineTiming,
          notes: notes.trim() || null,
        }),
      });
      await refreshUser();
      showToast('Account preferences saved.', 'success');
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Unable to save preferences.',
        'error'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    showToast('Signed out.', 'info');
  };

  return (
    <AppLayout>
      <section className="bg-botanical text-white">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
          <Badge tone="lime" className="mb-2.5">
            <UserCircle className="h-3.5 w-3.5" />
            My Account
          </Badge>
          {user ? (
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
                  {user.fullName}
                </h1>
                <p className="mt-1 text-sm text-white/75">{user.email}</p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {user.role === 'ADMIN' && (
                  <Button variant="lime" onClick={() => navigate('/admin/products')}>
                    <ShieldCheck className="h-4 w-4 text-botanical" />
                    Manage Product Catalog
                  </Button>
                )}
                <Button
                  variant="outline"
                  className="border-white/25 bg-white/10 text-white hover:bg-white/20"
                  onClick={handleLogout}
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </Button>
              </div>
            </div>
          ) : (
            <div>
              <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
                Personal <span className="text-fresh-lime">Care Account</span>
              </h1>
              <p className="mt-1.5 text-sm text-white/80">
                Sign in or create an account to persist your product matches, daily routines, and
                saved collection.
              </p>
            </div>
          )}
        </div>
      </section>

      <PageTransition className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        {authLoading || loadingProfile ? (
          <PageSkeleton />
        ) : !user ? (
          <Card className="mx-auto max-w-md p-8 shadow-elevated">
            <div className="mb-6 text-center">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-ice-blue text-ocean">
                <UserCircle className="h-6 w-6" />
              </div>
              <h2 className="font-display text-2xl font-bold text-midnight">
                {authTab === 'login' ? 'Sign In' : 'Create Account'}
              </h2>
              <p className="mt-1.5 text-xs text-slate-muted">
                Sync your preferences, matches, and routine completions across visits.
              </p>
            </div>

            <div className="mb-5 grid grid-cols-2 rounded-full bg-ice-blue p-1">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('login');
                  setAuthError('');
                }}
                className={`rounded-full py-2 text-xs font-semibold transition-all ${
                  authTab === 'login'
                    ? 'bg-ocean text-white shadow-sm'
                    : 'text-slate-muted hover:text-midnight'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('register');
                  setAuthError('');
                }}
                className={`rounded-full py-2 text-xs font-semibold transition-all ${
                  authTab === 'register'
                    ? 'bg-ocean text-white shadow-sm'
                    : 'text-slate-muted hover:text-midnight'
                }`}
              >
                Create Account
              </button>
            </div>

            {authError && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
              >
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authTab === 'register' && (
                <div>
                  <label
                    htmlFor="acc-name"
                    className="mb-1 block text-xs font-semibold text-midnight"
                  >
                    Full Name
                  </label>
                  <div className="relative">
                    <UserIcon className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-muted" />
                    <input
                      id="acc-name"
                      type="text"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      placeholder="Your name"
                      className="w-full rounded-xl border border-soft-border bg-white py-2.5 pl-10 pr-4 text-sm text-midnight focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="acc-email"
                  className="mb-1 block text-xs font-semibold text-midnight"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-muted" />
                  <input
                    id="acc-email"
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-soft-border bg-white py-2.5 pl-10 pr-4 text-sm text-midnight focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="acc-pass"
                  className="mb-1 block text-xs font-semibold text-midnight"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-muted" />
                  <input
                    id="acc-pass"
                    type="password"
                    required
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder={
                      authTab === 'register'
                        ? 'Min 8 chars with letter & number'
                        : 'Enter password'
                    }
                    className="w-full rounded-xl border border-soft-border bg-white py-2.5 pl-10 pr-4 text-sm text-midnight focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15"
                  />
                </div>
              </div>

              <Button type="submit" variant="primary" loading={authSubmitting} className="w-full">
                {authTab === 'login' ? 'Sign In' : 'Create Account'}
              </Button>
            </form>
          </Card>
        ) : (
          <Card className="p-7 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-midnight">
              Saved Care Preferences
            </h2>
            <p className="mt-1 text-xs text-slate-muted">
              Used to personalise your Smart Product Matcher and Care Routine recommendations.
            </p>

            <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="p-name"
                    className="mb-1 block text-xs font-semibold text-midnight"
                  >
                    Full Name
                  </label>
                  <input
                    id="p-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl border border-soft-border bg-white px-3.5 py-2.5 text-sm text-midnight focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15"
                  />
                </div>
                <div>
                  <label
                    htmlFor="p-sens"
                    className="mb-1 block text-xs font-semibold text-midnight"
                  >
                    Skin Sensitivity
                  </label>
                  <select
                    id="p-sens"
                    value={skinSensitivity}
                    onChange={(e) => setSkinSensitivity(e.target.value)}
                    className="w-full rounded-xl border border-soft-border bg-white px-3.5 py-2.5 text-sm text-midnight focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Mildly Sensitive">Mildly Sensitive</option>
                    <option value="Sensitive">Sensitive</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="p-frag"
                    className="mb-1 block text-xs font-semibold text-midnight"
                  >
                    Fragrance Preference
                  </label>
                  <select
                    id="p-frag"
                    value={fragrancePreference}
                    onChange={(e) => setFragrancePreference(e.target.value)}
                    className="w-full rounded-xl border border-soft-border bg-white px-3.5 py-2.5 text-sm text-midnight focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15"
                  >
                    <option value="Mild">Mild</option>
                    <option value="Fresh">Fresh</option>
                    <option value="Fragrance-Free">Fragrance-Free</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="p-type"
                    className="mb-1 block text-xs font-semibold text-midnight"
                  >
                    Preferred Product Type
                  </label>
                  <select
                    id="p-type"
                    value={preferredProductType}
                    onChange={(e) => setPreferredProductType(e.target.value)}
                    className="w-full rounded-xl border border-soft-border bg-white px-3.5 py-2.5 text-sm text-midnight focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15"
                  >
                    <option value="Cosmetic Deodorant Roll-On">
                      Cosmetic Deodorant Roll-On
                    </option>
                    <option value="Antiperspirant Roll-On">Antiperspirant Roll-On</option>
                    <option value="Sensitive Deodorant Roll-On">
                      Sensitive Deodorant Roll-On
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="p-act"
                    className="mb-1 block text-xs font-semibold text-midnight"
                  >
                    Daily Activity Level
                  </label>
                  <select
                    id="p-act"
                    value={activityLevel}
                    onChange={(e) => setActivityLevel(e.target.value)}
                    className="w-full rounded-xl border border-soft-border bg-white px-3.5 py-2.5 text-sm text-midnight focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15"
                  >
                    <option value="Light">Light</option>
                    <option value="Moderate">Moderate</option>
                    <option value="Active">Active</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="p-timing"
                    className="mb-1 block text-xs font-semibold text-midnight"
                  >
                    Routine Timing
                  </label>
                  <select
                    id="p-timing"
                    value={routineTiming}
                    onChange={(e) => setRoutineTiming(e.target.value)}
                    className="w-full rounded-xl border border-soft-border bg-white px-3.5 py-2.5 text-sm text-midnight focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15"
                  >
                    <option value="Morning">Morning</option>
                    <option value="Evening">Evening</option>
                    <option value="Morning & Evening">Morning &amp; Evening</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="p-notes"
                  className="mb-1 block text-xs font-semibold text-midnight"
                >
                  Personal Care Notes
                </label>
                <textarea
                  id="p-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Personal routine reminders..."
                  className="w-full rounded-xl border border-soft-border bg-white px-3.5 py-2.5 text-sm text-midnight focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-soft-border pt-4">
                <div className="flex gap-4 text-xs font-semibold text-ocean">
                  <Link to="/matcher" className="hover:underline">
                    Smart Product Matcher →
                  </Link>
                  <Link to="/routine" className="hover:underline">
                    Care Routine →
                  </Link>
                </div>
                <Button type="submit" variant="primary" loading={savingProfile}>
                  <CheckCircle2 className="h-4 w-4" />
                  Save Preferences
                </Button>
              </div>
            </form>
          </Card>
        )}
      </PageTransition>
    </AppLayout>
  );
}
