import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Bell,
  CalendarDays,
  CheckCircle2,
  Circle,
  Edit3,
  Flame,
  History,
  Sparkles,
  Sun,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { apiRequest, ApiError } from '../../lib/api';
import { Product, RoutineCompletion, RoutineStepItem, SavedRoutine } from '../../types';
import { AppLayout } from '../../components/layout/AppLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { PageTransition } from '../../components/ui/PageTransition';
import { useToast } from '../../context/ToastContext';

interface RoutinesPayload {
  routines: SavedRoutine[];
  activeRoutine: SavedRoutine | null;
  todayCompletion: RoutineCompletion | null;
  completions: RoutineCompletion[];
  stats: {
    totalCompletedDays: number;
    streakDays: number;
  };
}

export function DailyRoutinePage() {
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const queryProductId = searchParams.get('productId');

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [productId, setProductId] = useState('');
  const [skinSensitivity, setSkinSensitivity] = useState('Mildly Sensitive');
  const [fragrancePreference, setFragrancePreference] = useState('Mild');
  const [activityLevel, setActivityLevel] = useState('Moderate');
  const [routineTiming, setRoutineTiming] = useState<'morning' | 'evening' | 'both'>('morning');
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [reminderTime, setReminderTime] = useState('07:30');
  const [customTitle, setCustomTitle] = useState('');

  const [payload, setPayload] = useState<RoutinesPayload | null>(null);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [summaryTips, setSummaryTips] = useState<string[]>([]);

  const [editOpen, setEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editTiming, setEditTiming] = useState<'morning' | 'evening' | 'both'>('morning');
  const [editReminderEnabled, setEditReminderEnabled] = useState(false);
  const [editReminderTime, setEditReminderTime] = useState('07:30');
  const [editSteps, setEditSteps] = useState<RoutineStepItem[]>([]);
  const [savingEdit, setSavingEdit] = useState(false);

  const loadRoutines = async () => {
    const routineRes = await apiRequest<RoutinesPayload>('/routines');
    setPayload(routineRes);
    setCompletedIds(routineRes.todayCompletion?.completedStepIds || []);
    return routineRes;
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [prodRes, routineRes] = await Promise.all([
          apiRequest<{ products: Product[] }>('/products'),
          apiRequest<RoutinesPayload>('/routines'),
        ]);
        if (!active) return;
        setProducts(prodRes.products);
        setPayload(routineRes);
        setCompletedIds(routineRes.todayCompletion?.completedStepIds || []);

        const initialProductId =
          queryProductId || routineRes.activeRoutine?.productId || prodRes.products[0]?.id || '';
        setProductId(initialProductId);

        if (routineRes.activeRoutine) {
          setReminderEnabled(routineRes.activeRoutine.reminderEnabled);
          setReminderTime(routineRes.activeRoutine.reminderTime || '07:30');
          const snap = routineRes.activeRoutine.preferencesSnapshot || {};
          if (snap.skinSensitivity) setSkinSensitivity(snap.skinSensitivity);
          if (snap.fragrancePreference) setFragrancePreference(snap.fragrancePreference);
          if (snap.activityLevel) setActivityLevel(snap.activityLevel);
          if (
            snap.routineTiming === 'morning' ||
            snap.routineTiming === 'evening' ||
            snap.routineTiming === 'both'
          ) {
            setRoutineTiming(snap.routineTiming);
          }
        } else {
          const gen = await apiRequest<{
            routine: SavedRoutine;
            summaryTips: string[];
          }>('/routines/generate', {
            method: 'POST',
            body: JSON.stringify({
              skinSensitivity: 'Mildly Sensitive',
              fragrancePreference: 'Mild',
              activityLevel: 'Moderate',
              routineTiming: 'morning',
              productId: initialProductId || null,
              reminderEnabled: true,
              reminderTime: '07:30',
              saveAsActive: true,
            }),
          });
          if (active) {
            setSummaryTips(gen.summaryTips);
            await loadRoutines();
          }
        }
      } catch (err) {
        if (active) {
          showToast(
            err instanceof Error ? err.message : 'Unable to load Care Routine.',
            'error'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const activeRoutine = payload?.activeRoutine ?? null;
  const steps = useMemo(
    () => (Array.isArray(activeRoutine?.steps) ? activeRoutine.steps : []),
    [activeRoutine]
  );

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const res = await apiRequest<{ routine: SavedRoutine; summaryTips: string[] }>(
        '/routines/generate',
        {
          method: 'POST',
          body: JSON.stringify({
            skinSensitivity,
            fragrancePreference,
            activityLevel,
            routineTiming,
            productId: productId || null,
            customTitle: customTitle.trim() || undefined,
            reminderEnabled,
            reminderTime: reminderEnabled ? reminderTime : null,
            saveAsActive: true,
          }),
        }
      );
      setSummaryTips(res.summaryTips);
      setCustomTitle('');
      await loadRoutines();
      showToast('Personalised care routine generated and saved.', 'success');
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Unable to generate routine.',
        'error'
      );
    } finally {
      setGenerating(false);
    }
  };

  const toggleStep = async (stepId: string) => {
    if (!activeRoutine) return;
    const next = completedIds.includes(stepId)
      ? completedIds.filter((id) => id !== stepId)
      : [...completedIds, stepId];
    setCompletedIds(next);
    try {
      await apiRequest(`/routines/${activeRoutine.id}/complete`, {
        method: 'POST',
        body: JSON.stringify({ completedStepIds: next }),
      });
      await loadRoutines();
    } catch {
      setCompletedIds(completedIds);
    }
  };

  const openEditModal = () => {
    if (!activeRoutine) return;
    setEditTitle(activeRoutine.title);
    setEditTiming(
      (activeRoutine.routineTiming as 'morning' | 'evening' | 'both') || 'morning'
    );
    setEditReminderEnabled(activeRoutine.reminderEnabled);
    setEditReminderTime(activeRoutine.reminderTime || '07:30');
    setEditSteps(steps.map((s) => ({ ...s })));
    setEditOpen(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRoutine) return;
    setSavingEdit(true);
    try {
      await apiRequest(`/routines/${activeRoutine.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: editTitle.trim(),
          routineTiming: editTiming,
          reminderEnabled: editReminderEnabled,
          reminderTime: editReminderEnabled ? editReminderTime : null,
          steps: editSteps,
        }),
      });
      setEditOpen(false);
      await loadRoutines();
      showToast('Routine and daily reminder updated.', 'success');
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Unable to update routine.',
        'error'
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const chartDays = useMemo(() => {
    const map = new Map<string, RoutineCompletion>();
    for (const c of payload?.completions || []) {
      map.set(c.completionDate.slice(0, 10), c);
    }
    const items: Array<{ label: string; pct: number }> = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
      const iso = d.toISOString().slice(0, 10);
      const rec = map.get(iso);
      const pct =
        rec && rec.totalSteps > 0
          ? Math.round((rec.completedStepIds.length / rec.totalSteps) * 100)
          : 0;
      items.push({
        label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        pct,
      });
    }
    return items;
  }, [payload?.completions]);

  const progressPct =
    steps.length > 0 ? Math.round((completedIds.length / steps.length) * 100) : 0;

  return (
    <AppLayout>
      {/* Deep Botanical Green Header Band */}
      <section className="bg-botanical text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 py-10 sm:flex-row sm:items-end sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-fresh-lime px-3 py-1 text-xs font-bold text-botanical">
              <Sun className="h-3.5 w-3.5" />
              PERSONALISED CARE ROUTINE
            </span>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Your Daily Underarm <span className="text-fresh-lime">Routine.</span>
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-white/80">
              Generate, edit, and track your morning care, recommended quantity, drying guidance,
              daily hygiene, and precautions—with saved daily reminders.
            </p>
          </div>
          {activeRoutine && (
            <button
              type="button"
              onClick={openEditModal}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
            >
              <Edit3 className="h-4 w-4 text-fresh-lime" />
              Edit Routine &amp; Reminder
            </button>
          )}
        </div>
      </section>

      <PageTransition className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {loading ? (
          <PageSkeleton />
        ) : (
          <div className="space-y-8">
            {/* Progress & Reminder Row */}
            <div className="grid gap-4 sm:grid-cols-3">
              <Card>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-slate-muted">Today&apos;s Progress</p>
                  <Badge tone="lime">{progressPct}%</Badge>
                </div>
                <p className="mt-1 font-display text-3xl font-bold text-midnight">
                  {completedIds.length} of {steps.length} steps
                </p>
                <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-ice-blue">
                  <div
                    className="h-full rounded-full bg-ocean transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </Card>

              <Card variant="ice">
                <div className="flex items-center justify-between text-slate-muted">
                  <span className="text-xs font-semibold">Completion Streak</span>
                  <Flame className="h-4 w-4 text-ocean" />
                </div>
                <p className="mt-1 font-display text-3xl font-bold text-midnight">
                  {payload?.stats.streakDays ?? 0} day(s)
                </p>
                <p className="mt-1 text-xs text-slate-muted">
                  {payload?.stats.totalCompletedDays ?? 0} full routine day(s) recorded
                </p>
              </Card>

              <Card>
                <div className="flex items-center justify-between text-slate-muted">
                  <span className="text-xs font-semibold">Daily Reminder</span>
                  <Bell className="h-4 w-4 text-ocean" />
                </div>
                <p className="mt-1 font-display text-2xl font-bold text-midnight">
                  {activeRoutine?.reminderEnabled
                    ? `Daily at ${activeRoutine.reminderTime || '07:30'}`
                    : 'Reminders Off'}
                </p>
                <button
                  type="button"
                  onClick={openEditModal}
                  className="mt-1 text-xs font-semibold text-ocean hover:underline"
                >
                  Configure reminder →
                </button>
              </Card>
            </div>

            <div className="grid gap-8 lg:grid-cols-12">
              {/* Left: Routine Generator */}
              <Card className="lg:col-span-5">
                <h2 className="font-display text-2xl font-bold text-midnight">
                  Generate New Routine
                </h2>
                <p className="mt-1 text-xs text-slate-muted">
                  Choose your selected product, timing, and daily reminder settings.
                </p>

                <form onSubmit={handleGenerate} className="mt-5 space-y-4">
                  <div>
                    <label htmlFor="rt-title" className="mb-1 block text-xs font-semibold text-midnight">
                      Routine Name (optional)
                    </label>
                    <input
                      id="rt-title"
                      type="text"
                      value={customTitle}
                      onChange={(e) => setCustomTitle(e.target.value)}
                      placeholder="e.g. Weekday Morning Ritual"
                      className="w-full rounded-xl border border-soft-border bg-white px-3.5 py-2.5 text-sm text-midnight focus:border-ocean focus:outline-none"
                    />
                  </div>

                  {products.length > 0 && (
                    <div>
                      <label htmlFor="rt-product" className="mb-1 block text-xs font-semibold text-midnight">
                        Selected Product
                      </label>
                      <select
                        id="rt-product"
                        value={productId}
                        onChange={(e) => setProductId(e.target.value)}
                        className="w-full rounded-xl border border-soft-border bg-white px-3.5 py-2.5 text-sm text-midnight focus:border-ocean focus:outline-none"
                      >
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="rt-timing" className="mb-1 block text-xs font-semibold text-midnight">
                        Timing
                      </label>
                      <select
                        id="rt-timing"
                        value={routineTiming}
                        onChange={(e) =>
                          setRoutineTiming(e.target.value as 'morning' | 'evening' | 'both')
                        }
                        className="w-full rounded-xl border border-soft-border bg-white px-3 py-2 text-sm text-midnight"
                      >
                        <option value="morning">Morning</option>
                        <option value="evening">Evening</option>
                        <option value="both">Morning &amp; Evening</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="rt-skin" className="mb-1 block text-xs font-semibold text-midnight">
                        Skin Sensitivity
                      </label>
                      <select
                        id="rt-skin"
                        value={skinSensitivity}
                        onChange={(e) => setSkinSensitivity(e.target.value)}
                        className="w-full rounded-xl border border-soft-border bg-white px-3 py-2 text-sm text-midnight"
                      >
                        <option value="Normal">Normal</option>
                        <option value="Mildly Sensitive">Mildly Sensitive</option>
                        <option value="Sensitive">Sensitive</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="rt-frag" className="mb-1 block text-xs font-semibold text-midnight">
                        Fragrance
                      </label>
                      <select
                        id="rt-frag"
                        value={fragrancePreference}
                        onChange={(e) => setFragrancePreference(e.target.value)}
                        className="w-full rounded-xl border border-soft-border bg-white px-3 py-2 text-sm text-midnight"
                      >
                        <option value="Mild">Mild</option>
                        <option value="Fresh">Fresh</option>
                        <option value="Fragrance-Free">Fragrance-Free</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="rt-activity" className="mb-1 block text-xs font-semibold text-midnight">
                        Activity Level
                      </label>
                      <select
                        id="rt-activity"
                        value={activityLevel}
                        onChange={(e) => setActivityLevel(e.target.value)}
                        className="w-full rounded-xl border border-soft-border bg-white px-3 py-2 text-sm text-midnight"
                      >
                        <option value="Light">Light</option>
                        <option value="Moderate">Moderate</option>
                        <option value="Active">Active</option>
                      </select>
                    </div>
                  </div>

                  <div className="rounded-xl border border-soft-border bg-ice-blue p-4">
                    <div className="flex items-center justify-between gap-3">
                      <label className="flex items-center gap-2 text-xs font-semibold text-midnight">
                        <input
                          type="checkbox"
                          checked={reminderEnabled}
                          onChange={(e) => setReminderEnabled(e.target.checked)}
                          className="h-4 w-4 rounded border-soft-border text-ocean"
                        />
                        Enable daily reminder
                      </label>
                      {reminderEnabled && (
                        <input
                          type="time"
                          aria-label="Daily reminder time"
                          value={reminderTime}
                          onChange={(e) => setReminderTime(e.target.value)}
                          className="rounded-lg border border-soft-border bg-white px-2.5 py-1 text-xs text-midnight"
                        />
                      )}
                    </div>
                  </div>

                  <Button type="submit" variant="primary" loading={generating} size="lg" className="w-full">
                    <Sparkles className="h-4 w-4" />
                    Generate &amp; Save Routine
                  </Button>
                </form>
              </Card>

              {/* Right: Active Routine Checklist + Progress Chart + History */}
              <div className="space-y-6 lg:col-span-7">
                {activeRoutine && (
                  <Card className="p-6 sm:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-soft-border pb-4">
                      <div>
                        <Badge tone="ocean" className="mb-1.5">
                          Active Routine · {activeRoutine.product?.name || 'Daily Roll-On'}
                        </Badge>
                        <h2 className="font-display text-2xl font-bold text-midnight sm:text-3xl">
                          {activeRoutine.title}
                        </h2>
                      </div>
                      <Badge tone="lime">
                        {completedIds.length} / {steps.length} completed today
                      </Badge>
                    </div>

                    {summaryTips.length > 0 && (
                      <div className="mt-4 rounded-xl bg-ice-blue px-4 py-3 text-xs text-midnight-soft">
                        {summaryTips.map((t, i) => (
                          <p key={i}>{t}</p>
                        ))}
                      </div>
                    )}

                    <div className="mt-5 space-y-3">
                      {steps.map((step, i) => {
                        const checked = completedIds.includes(step.id);
                        return (
                          <button
                            key={step.id}
                            type="button"
                            onClick={() => toggleStep(step.id)}
                            className={`flex w-full items-start gap-3.5 rounded-xl border p-4 text-left transition-all ${
                              checked
                                ? 'border-ocean/40 bg-ice-blue'
                                : 'border-soft-border bg-white hover:border-ocean/50'
                            }`}
                          >
                            {checked ? (
                              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-ocean" />
                            ) : (
                              <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-muted-light" />
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span
                                  className={`text-sm font-semibold ${
                                    checked ? 'text-ocean line-through' : 'text-midnight'
                                  }`}
                                >
                                  {i + 1}. {step.title}
                                </span>
                                <div className="flex items-center gap-2">
                                  <Badge tone="ice">{step.category}</Badge>
                                  <span className="text-[11px] text-slate-muted">
                                    {step.durationLabel}
                                  </span>
                                </div>
                              </div>
                              <p className="mt-1 text-xs leading-relaxed text-slate-muted">
                                {step.detail}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-soft-border pt-4 text-xs">
                      <Link to="/saved" className="font-semibold text-ocean hover:underline">
                        View All Saved Routines →
                      </Link>
                      {activeRoutine.product && (
                        <Link
                          to={`/products/${activeRoutine.product.slug}`}
                          className="font-medium text-slate-muted hover:text-ocean"
                        >
                          Product Details &amp; Instructions
                        </Link>
                      )}
                    </div>
                  </Card>
                )}

                <div className="grid gap-6 md:grid-cols-2">
                  <Card>
                    <div className="mb-3 flex items-center gap-2">
                      <CalendarDays className="h-4 w-4 text-ocean" />
                      <h3 className="font-display text-lg font-bold text-midnight">
                        7-Day Routine Progress
                      </h3>
                    </div>
                    <div className="h-44 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartDays}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#DCE6E8" />
                          <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#60747E' }} />
                          <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#60747E' }} />
                          <Tooltip />
                          <Bar dataKey="pct" name="Completion %" fill="#086394" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>

                  <Card>
                    <div className="mb-3 flex items-center gap-2">
                      <History className="h-4 w-4 text-botanical" />
                      <h3 className="font-display text-lg font-bold text-midnight">
                        Routine History
                      </h3>
                    </div>
                    {(payload?.completions.length ?? 0) === 0 ? (
                      <p className="text-xs text-slate-muted">
                        Check off your routine steps above to start building your history log.
                      </p>
                    ) : (
                      <div className="max-h-44 space-y-2 overflow-y-auto pr-1">
                        {payload?.completions.slice(0, 6).map((c) => (
                          <div
                            key={c.id}
                            className="flex items-center justify-between rounded-xl border border-soft-border bg-soft-ivory px-3 py-2 text-xs"
                          >
                            <div>
                              <p className="font-semibold text-midnight">
                                {new Date(c.completionDate).toLocaleDateString(undefined, {
                                  month: 'short',
                                  day: 'numeric',
                                })}
                              </p>
                              <p className="text-[11px] text-slate-muted">
                                {c.routine?.title || 'Care Routine'}
                              </p>
                            </div>
                            <Badge tone={c.isFullyCompleted ? 'lime' : 'ice'}>
                              {c.completedStepIds.length}/{c.totalSteps}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                </div>
              </div>
            </div>
          </div>
        )}

        <Modal
          open={editOpen}
          onClose={() => setEditOpen(false)}
          title="Edit Routine & Daily Reminder"
          subtitle="Customize your saved steps, timing, and daily reminder schedule."
          maxWidthClass="max-w-2xl"
        >
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-midnight">Routine Title</label>
                <input
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-xl border border-soft-border px-3 py-2 text-sm text-midnight"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-midnight">Timing</label>
                <select
                  value={editTiming}
                  onChange={(e) =>
                    setEditTiming(e.target.value as 'morning' | 'evening' | 'both')
                  }
                  className="w-full rounded-xl border border-soft-border px-3 py-2 text-sm text-midnight"
                >
                  <option value="morning">Morning</option>
                  <option value="evening">Evening</option>
                  <option value="both">Morning &amp; Evening</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-ice-blue p-3.5">
              <label className="flex items-center gap-2 text-xs font-semibold text-midnight">
                <input
                  type="checkbox"
                  checked={editReminderEnabled}
                  onChange={(e) => setEditReminderEnabled(e.target.checked)}
                />
                Enable Daily Reminder
              </label>
              {editReminderEnabled && (
                <input
                  type="time"
                  value={editReminderTime}
                  onChange={(e) => setEditReminderTime(e.target.value)}
                  className="rounded-lg border border-soft-border bg-white px-2.5 py-1 text-xs"
                />
              )}
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-muted">
                Edit Steps
              </p>
              {editSteps.map((step, idx) => (
                <div key={step.id} className="space-y-2 rounded-xl border border-soft-border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-ocean">{step.category}</span>
                    <input
                      value={step.durationLabel}
                      onChange={(e) => {
                        const copy = [...editSteps];
                        copy[idx] = { ...copy[idx], durationLabel: e.target.value };
                        setEditSteps(copy);
                      }}
                      className="w-24 rounded-lg border border-soft-border px-2 py-1 text-xs"
                    />
                  </div>
                  <input
                    value={step.title}
                    onChange={(e) => {
                      const copy = [...editSteps];
                      copy[idx] = { ...copy[idx], title: e.target.value };
                      setEditSteps(copy);
                    }}
                    className="w-full rounded-lg border border-soft-border px-3 py-1.5 text-xs font-semibold"
                  />
                  <textarea
                    rows={2}
                    value={step.detail}
                    onChange={(e) => {
                      const copy = [...editSteps];
                      copy[idx] = { ...copy[idx], detail: e.target.value };
                      setEditSteps(copy);
                    }}
                    className="w-full rounded-lg border border-soft-border px-3 py-1.5 text-xs"
                  />
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={savingEdit}>
                Save Routine Changes
              </Button>
            </div>
          </form>
        </Modal>
      </PageTransition>
    </AppLayout>
  );
}
