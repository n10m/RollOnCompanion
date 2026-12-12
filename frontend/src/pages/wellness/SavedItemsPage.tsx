import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Sun,
  Trash2,
} from 'lucide-react';
import { apiRequest, ApiError } from '../../lib/api';
import { SavedProductItem, SavedRoutine } from '../../types';
import { AppLayout } from '../../components/layout/AppLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../context/ToastContext';

export function SavedItemsPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [routines, setRoutines] = useState<SavedRoutine[]>([]);
  const [savedProducts, setSavedProducts] = useState<SavedProductItem[]>([]);
  const [deleteRoutineTarget, setDeleteRoutineTarget] = useState<SavedRoutine | null>(null);

  const loadSaved = async () => {
    try {
      const [routineRes, prodRes] = await Promise.all([
        apiRequest<{ routines: SavedRoutine[] }>('/routines'),
        apiRequest<{ savedProducts: SavedProductItem[] }>('/discovery/saved-products'),
      ]);
      setRoutines(routineRes.routines);
      setSavedProducts(prodRes.savedProducts);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to load saved items.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSaved();
  }, []);

  const handleActivateRoutine = async (routineId: string) => {
    try {
      await apiRequest(`/routines/${routineId}/activate`, { method: 'PATCH' });
      showToast('Active care routine updated.', 'success');
      await loadSaved();
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Unable to activate routine.',
        'error'
      );
    }
  };

  const handleDeleteRoutine = async () => {
    if (!deleteRoutineTarget) return;
    try {
      await apiRequest(`/routines/${deleteRoutineTarget.id}`, { method: 'DELETE' });
      setDeleteRoutineTarget(null);
      showToast('Saved routine deleted.', 'success');
      await loadSaved();
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Unable to delete routine.',
        'error'
      );
    }
  };

  const handleRemoveProduct = async (productId: string) => {
    try {
      await apiRequest(`/discovery/saved-products/${productId}`, { method: 'DELETE' });
      setSavedProducts((prev) => prev.filter((p) => p.productId !== productId));
      showToast('Removed from saved products.', 'info');
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Unable to remove product.',
        'error'
      );
    }
  };

  return (
    <AppLayout>
      <section className="bg-botanical text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <Badge tone="lime" className="mb-3">
              <Bookmark className="h-3.5 w-3.5" />
              Saved Collection
            </Badge>
            <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              My Saved <span className="text-fresh-lime">Products &amp; Routines</span>
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-white/80">
              Access your bookmarked underarm-care formulas and switch between saved daily care
              routines anytime.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {loading ? (
          <PageSkeleton />
        ) : (
          <div className="space-y-10">
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-2xl font-bold text-midnight">
                  Saved Products ({savedProducts.length})
                </h2>
                <Link
                  to="/explorer"
                  className="text-xs font-semibold text-ocean hover:underline"
                >
                  Browse Product Explorer →
                </Link>
              </div>

              {savedProducts.length === 0 ? (
                <EmptyState
                  icon={Bookmark}
                  title="No saved products yet"
                  description="Use Smart Product Matcher or Product Explorer to bookmark products you want to revisit or compare."
                  action={
                    <Button variant="primary" onClick={() => navigate('/matcher')}>
                      Find Product Matches
                    </Button>
                  }
                />
              ) : (
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {savedProducts.map((item) => (
                    <Card key={item.id} hoverable className="flex flex-col justify-between p-5">
                      <div>
                        <div className="mb-4 overflow-hidden rounded-2xl border border-soft-border bg-ice-blue">
                          <img
                            src={item.product.imageUrl || '/images/hero-rollon.jpg'}
                            alt={item.product.name}
                            loading="eager"
                            className="block h-44 w-full object-cover"
                          />
                        </div>
                        <Badge tone="ice">{item.product.productType}</Badge>
                        <h3 className="mt-2.5 font-display text-lg font-bold text-midnight">
                          {item.product.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-muted">{item.product.brand}</p>
                      </div>
                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-soft-border pt-3">
                        <Link
                          to={`/products/${item.product.slug}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-ocean hover:underline"
                        >
                          Product Details <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        <Button
                          size="sm"
                          variant="ghost"
                          aria-label="Remove saved product"
                          className="text-red-700 hover:bg-red-50"
                          onClick={() => handleRemoveProduct(item.productId)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-2xl font-bold text-midnight">
                  Saved Care Routines ({routines.length})
                </h2>
                <Button size="sm" variant="primary" onClick={() => navigate('/routine')}>
                  New Routine
                </Button>
              </div>

              {routines.length === 0 ? (
                <EmptyState
                  icon={Sun}
                  title="No saved routines yet"
                  description="Generate your personalised daily underarm routine to save it here."
                  action={
                    <Button variant="primary" onClick={() => navigate('/routine')}>
                      Create Care Routine
                    </Button>
                  }
                />
              ) : (
                <div className="grid gap-5 md:grid-cols-2">
                  {routines.map((rt) => (
                    <Card key={rt.id} hoverable className="flex flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <Badge tone={rt.isActive ? 'lime' : 'neutral'}>
                            {rt.isActive ? (
                              <>
                                <CheckCircle2 className="h-3 w-3" /> Active Routine
                              </>
                            ) : (
                              'Saved'
                            )}
                          </Badge>
                          <span className="text-xs text-slate-muted">
                            {new Date(rt.updatedAt).toLocaleDateString()}
                          </span>
                        </div>
                        <h3 className="mt-3 font-display text-xl font-bold text-midnight">
                          {rt.title}
                        </h3>
                        <p className="mt-1 text-xs text-slate-muted">
                          {Array.isArray(rt.steps) ? rt.steps.length : 0} steps ·{' '}
                          {rt.product?.name || 'Daily Roll-On'}
                        </p>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-soft-border pt-3">
                        <div className="flex gap-2">
                          {!rt.isActive && (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => handleActivateRoutine(rt.id)}
                            >
                              Set Active
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => navigate('/routine')}
                          >
                            Open Routine
                          </Button>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          aria-label="Delete saved routine"
                          className="text-red-700 hover:bg-red-50"
                          onClick={() => setDeleteRoutineTarget(rt)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        <ConfirmDialog
          open={Boolean(deleteRoutineTarget)}
          onClose={() => setDeleteRoutineTarget(null)}
          onConfirm={handleDeleteRoutine}
          title="Remove Saved Routine"
          message="Are you sure you want to remove this saved routine?"
          confirmLabel="Remove"
        />
      </div>
    </AppLayout>
  );
}
