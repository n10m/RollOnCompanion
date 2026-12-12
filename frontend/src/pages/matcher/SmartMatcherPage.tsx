import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { apiRequest, ApiError } from '../../lib/api';
import { MatchPreferenceKey, ProductMatchResult } from '../../types';
import { AppLayout } from '../../components/layout/AppLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { PageTransition } from '../../components/ui/PageTransition';
import { useToast } from '../../context/ToastContext';

interface PreferenceOption {
  key: MatchPreferenceKey;
  label: string;
  description: string;
}

const FRAGRANCE_CHOICES = ['Any', 'Mild', 'Fresh', 'Fragrance-Free'];

export function SmartMatcherPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [options, setOptions] = useState<PreferenceOption[]>([]);
  const [selectedPrefs, setSelectedPrefs] = useState<MatchPreferenceKey[]>([
    'body_odour_management',
    'quick_drying',
    'non_sticky',
  ]);
  const [preferredFragrance, setPreferredFragrance] = useState('Any');
  const [result, setResult] = useState<ProductMatchResult | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [prefRes, discRes] = await Promise.all([
          apiRequest<{
            preferences: MatchPreferenceKey[];
            preferredFragrance: string;
            options: PreferenceOption[];
          }>('/matcher/preferences'),
          apiRequest<{ savedProductIds: string[] }>('/discovery/discover'),
        ]);
        if (!active) return;

        setOptions(prefRes.options);
        const initialPrefs =
          prefRes.preferences.length > 0
            ? prefRes.preferences
            : (['body_odour_management', 'quick_drying'] as MatchPreferenceKey[]);
        setSelectedPrefs(initialPrefs);
        setPreferredFragrance(prefRes.preferredFragrance || 'Any');
        setSavedIds(discRes.savedProductIds);

        const evalRes = await apiRequest<{ result: ProductMatchResult }>('/matcher/evaluate', {
          method: 'POST',
          body: JSON.stringify({
            preferences: initialPrefs,
            preferredFragrance: prefRes.preferredFragrance || 'Any',
          }),
        });
        if (active) setResult(evalRes.result);
      } catch (err) {
        if (active) {
          showToast(
            err instanceof Error ? err.message : 'Unable to load Smart Product Matcher.',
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

  const togglePref = (key: MatchPreferenceKey) => {
    setSelectedPrefs((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleFindMatches = async () => {
    if (selectedPrefs.length === 0) {
      showToast('Please select at least one preference to match products.', 'error');
      return;
    }
    setEvaluating(true);
    try {
      const res = await apiRequest<{ result: ProductMatchResult }>('/matcher/evaluate', {
        method: 'POST',
        body: JSON.stringify({
          preferences: selectedPrefs,
          preferredFragrance,
        }),
      });
      setResult(res.result);
      showToast('Updated personalised product matches.', 'success');
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Unable to evaluate matches.',
        'error'
      );
    } finally {
      setEvaluating(false);
    }
  };

  const toggleSaveProduct = async (productId: string) => {
    const isSaved = savedIds.includes(productId);
    try {
      if (isSaved) {
        await apiRequest(`/discovery/saved-products/${productId}`, { method: 'DELETE' });
        setSavedIds((prev) => prev.filter((id) => id !== productId));
        showToast('Removed from Saved Products.', 'info');
      } else {
        await apiRequest('/discovery/saved-products', {
          method: 'POST',
          body: JSON.stringify({ productId }),
        });
        setSavedIds((prev) => [...prev, productId]);
        showToast('Saved to My Saved Products.', 'success');
      }
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Could not update saved products.',
        'error'
      );
    }
  };

  return (
    <AppLayout>
      {/* Deep Botanical Green Header Band */}
      <section className="bg-botanical text-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-fresh-lime px-3 py-1 text-xs font-bold text-botanical">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            CENTRAL FEATURE · SMART PRODUCT MATCHER
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Find Your Ideal Roll-On <span className="text-fresh-lime">Match.</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
            Select your underarm-care priorities below. We score every catalogued product strictly
            against verified attributes—highlighting clear matches and unverified gaps.
          </p>
        </div>
      </section>

      <PageTransition className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {loading ? (
          <PageSkeleton />
        ) : (
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Left Panel: Pure White Preferences Card with Ocean Blue Selected States */}
            <div className="lg:col-span-5">
              <Card className="sticky top-24 p-6">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-bold text-midnight">
                    Select Preferences
                  </h2>
                  <Badge tone="lime">{selectedPrefs.length} selected</Badge>
                </div>
                <p className="mt-1 text-xs text-slate-muted">
                  Toggle the requirements that matter most for your daily routine.
                </p>

                <div className="mt-5 space-y-2.5">
                  {options.map((opt) => {
                    const active = selectedPrefs.includes(opt.key);
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => togglePref(opt.key)}
                        className={`flex w-full items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-all ${
                          active
                            ? 'border-ocean bg-ice-blue ring-1 ring-ocean/30'
                            : 'border-soft-border bg-soft-ivory hover:border-ocean/40'
                        }`}
                      >
                        <div>
                          <p
                            className={`text-sm font-semibold ${
                              active ? 'text-ocean' : 'text-midnight'
                            }`}
                          >
                            {opt.label}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-muted">{opt.description}</p>
                        </div>
                        {active && (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ocean" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedPrefs.includes('fragrance_preference') && (
                  <div className="mt-4 rounded-xl border border-soft-border bg-ice-blue/70 p-4">
                    <label
                      htmlFor="matcher-frag"
                      className="mb-1.5 block text-xs font-semibold text-midnight"
                    >
                      Preferred Fragrance Profile
                    </label>
                    <select
                      id="matcher-frag"
                      value={preferredFragrance}
                      onChange={(e) => setPreferredFragrance(e.target.value)}
                      className="w-full rounded-xl border border-soft-border bg-white px-3 py-2 text-xs text-midnight focus:border-ocean focus:outline-none"
                    >
                      {FRAGRANCE_CHOICES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <Button
                  variant="primary"
                  size="lg"
                  loading={evaluating}
                  onClick={handleFindMatches}
                  className="mt-6 w-full"
                >
                  <Sparkles className="h-4 w-4" />
                  Calculate Product Matches
                </Button>
              </Card>
            </div>

            {/* Right Panel: Ranked Product Matches */}
            <div className="space-y-5 lg:col-span-7">
              {result && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-soft-border bg-ice-blue px-5 py-3.5 text-xs">
                    <span className="font-medium text-midnight">
                      Evaluated <strong>{result.evaluatedCount}</strong> verified catalog
                      product(s) against <strong>{result.selectedPreferences.length}</strong>{' '}
                      preference(s)
                    </span>
                    <Link
                      to="/compare"
                      className="font-semibold text-ocean hover:underline"
                    >
                      Compare Side-by-Side →
                    </Link>
                  </div>

                  {result.matches.map((match, idx) => {
                    const isSaved = savedIds.includes(match.productId);
                    return (
                      <Card key={match.productId} className="p-6">
                        <div className="flex flex-col gap-5 sm:flex-row">
                          <img
                            src={match.imageUrl || '/images/hero-rollon.jpg'}
                            alt={match.name}
                            className="h-36 w-full rounded-xl border border-soft-border object-cover sm:w-36 sm:shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  {idx === 0 && <Badge tone="lime">Top Match</Badge>}
                                  <Badge
                                    tone={
                                      match.suitabilityScore >= 75
                                        ? 'ocean'
                                        : match.suitabilityScore >= 45
                                          ? 'amber'
                                          : 'neutral'
                                    }
                                  >
                                    {match.suitabilityScore}% Suitability · {match.matchTier}
                                  </Badge>
                                </div>
                                <h3 className="mt-2 font-display text-2xl font-bold text-midnight">
                                  {match.name}
                                </h3>
                                <p className="text-xs text-slate-muted">
                                  {match.brand} · {match.productType} · Fragrance:{' '}
                                  {match.fragranceProfile}
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() => toggleSaveProduct(match.productId)}
                                aria-label={isSaved ? 'Remove from saved' : 'Save product'}
                                className={`rounded-xl border p-2.5 transition-colors ${
                                  isSaved
                                    ? 'border-ocean bg-ice-blue text-ocean'
                                    : 'border-soft-border bg-white text-slate-muted hover:border-ocean hover:text-ocean'
                                }`}
                              >
                                {isSaved ? (
                                  <BookmarkCheck className="h-4 w-4" />
                                ) : (
                                  <Bookmark className="h-4 w-4" />
                                )}
                              </button>
                            </div>

                            <p className="mt-2.5 text-xs leading-relaxed text-midnight-soft">
                              {match.shortDescription}
                            </p>

                            {/* Fresh Lime / Ocean Suitability Bar */}
                            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-ice-blue">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                  match.suitabilityScore >= 75
                                    ? 'bg-ocean'
                                    : match.suitabilityScore >= 45
                                      ? 'bg-fresh-lime-hover'
                                      : 'bg-slate-muted-light'
                                }`}
                                style={{ width: `${match.suitabilityScore}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="mt-5 grid gap-4 border-t border-soft-border pt-4 md:grid-cols-2">
                          <div>
                            <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-botanical">
                              <ShieldCheck className="h-4 w-4 text-ocean" />
                              Why It Matches ({match.matchedRequirements.length})
                            </p>
                            {match.matchedRequirements.length === 0 ? (
                              <p className="text-xs text-slate-muted">
                                No selected preferences are verified matches.
                              </p>
                            ) : (
                              <ul className="space-y-2">
                                {match.matchedRequirements.map((req) => (
                                  <li
                                    key={req.preference}
                                    className="rounded-xl border border-soft-border bg-ice-blue/70 px-3 py-2 text-xs"
                                  >
                                    <p className="font-semibold text-midnight">{req.label}</p>
                                    <p className="mt-0.5 text-slate-muted">{req.reason}</p>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>

                          <div>
                            <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-midnight">
                              <AlertCircle className="h-4 w-4 text-amber-700" />
                              Does Not Meet / Unverified ({match.unmetOrUnverified.length})
                            </p>
                            {match.unmetOrUnverified.length === 0 ? (
                              <p className="text-xs font-medium text-botanical">
                                All selected requirements are supported by verified attributes.
                              </p>
                            ) : (
                              <ul className="space-y-2">
                                {match.unmetOrUnverified.map((gap) => (
                                  <li
                                    key={gap.preference}
                                    className="rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs"
                                  >
                                    <p className="flex items-center justify-between font-semibold text-midnight">
                                      <span>{gap.label}</span>
                                      <span className="inline-flex items-center gap-1 text-[10px] uppercase text-amber-900">
                                        <XCircle className="h-3 w-3" />
                                        {gap.status.replace('_', ' ')}
                                      </span>
                                    </p>
                                    <p className="mt-0.5 text-slate-muted">{gap.reason}</p>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-soft-border pt-4">
                          <span className="text-[11px] text-slate-muted">
                            Ingredients: {match.ingredientsStatusLabel}
                          </span>
                          <div className="flex flex-wrap gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => navigate(`/products/${match.slug}`)}
                            >
                              Product Details
                            </Button>
                            <Button
                              size="sm"
                              variant="primary"
                              onClick={() =>
                                navigate(`/routine?productId=${match.productId}`)
                              }
                            >
                              Build Care Routine
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>
                      </Card>
                    );
                  })}

                  <p className="rounded-2xl border border-soft-border bg-white px-5 py-3.5 text-xs text-slate-muted">
                    {result.transparencyNote}
                  </p>
                </>
              )}
            </div>
          </div>
        )}
      </PageTransition>
    </AppLayout>
  );
}
