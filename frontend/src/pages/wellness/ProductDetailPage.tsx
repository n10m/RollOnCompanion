import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ShieldCheck,
  ShieldX,
  Sparkles,
} from 'lucide-react';
import { apiRequest, ApiError } from '../../lib/api';
import { Product } from '../../types';
import { AppLayout } from '../../components/layout/AppLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { PageTransition } from '../../components/ui/PageTransition';
import { useToast } from '../../context/ToastContext';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState<Product | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const targetSlug = slug || 'be-bodywise-underarm-roll-on';
        const [prodRes, discRes] = await Promise.all([
          apiRequest<{ product: Product }>(`/products/${targetSlug}`),
          apiRequest<{ savedProductIds: string[] }>('/discovery/discover'),
        ]);
        if (!active) return;
        setProduct(prodRes.product);
        setIsSaved(discRes.savedProductIds.includes(prodRes.product.id));
      } catch {
        if (active) setProduct(null);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

  const handleToggleSave = async () => {
    if (!product) return;
    try {
      if (isSaved) {
        await apiRequest(`/discovery/saved-products/${product.id}`, { method: 'DELETE' });
        setIsSaved(false);
        showToast('Removed from Saved Products.', 'info');
      } else {
        await apiRequest('/discovery/saved-products', {
          method: 'POST',
          body: JSON.stringify({ productId: product.id }),
        });
        setIsSaved(true);
        showToast('Saved to My Saved Products.', 'success');
      }
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Unable to update saved status.',
        'error'
      );
    }
  };

  return (
    <AppLayout>
      <PageTransition className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        {loading ? (
          <PageSkeleton />
        ) : !product ? (
          <EmptyState
            icon={ShieldX}
            title="Product not found"
            description="This product record could not be found in the active catalog."
            action={
              <Button onClick={() => navigate('/explorer')}>Back to Product Explorer</Button>
            }
          />
        ) : (
          <div className="space-y-8">
            <Link
              to="/explorer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-ocean hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Product Explorer
            </Link>

            <Card className="grid gap-8 p-7 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <img
                  src={product.imageUrl || '/images/hero-rollon.jpg'}
                  alt={product.name}
                  className="h-80 w-full rounded-xl border border-soft-border object-cover"
                />
              </div>
              <div className="flex flex-col justify-between lg:col-span-7">
                <div>
                  <div className="flex flex-wrap gap-2">
                    <Badge tone="ocean">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {product.productType}
                    </Badge>
                    <Badge tone="lime">Fragrance: {product.fragranceProfile}</Badge>
                    <Badge tone={product.antiperspirantVerified ? 'ocean' : 'amber'}>
                      {product.antiperspirantVerified
                        ? 'Verified Antiperspirant'
                        : 'Cosmetic Deodorant Format'}
                    </Badge>
                  </div>

                  <h1 className="mt-4 font-display text-3xl font-extrabold text-midnight sm:text-4xl">
                    {product.name}
                  </h1>
                  <p className="mt-1 text-sm text-slate-muted">{product.brand}</p>
                  <p className="mt-4 text-sm leading-relaxed text-midnight-soft">
                    {product.overview}
                  </p>

                  <div className="mt-4 rounded-xl border border-soft-border bg-ice-blue p-4 text-xs leading-relaxed text-midnight-soft">
                    <strong className="text-midnight">Verification Summary:</strong>{' '}
                    {product.verificationSummary}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Button
                    variant="primary"
                    onClick={() => navigate(`/routine?productId=${product.id}`)}
                  >
                    <Sparkles className="h-4 w-4" />
                    Generate Routine For This Product
                  </Button>
                  <Button variant="outline" onClick={handleToggleSave}>
                    {isSaved ? (
                      <>
                        <BookmarkCheck className="h-4 w-4 text-ocean" /> Saved
                      </>
                    ) : (
                      <>
                        <Bookmark className="h-4 w-4" /> Save Product
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </Card>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <h2 className="font-display text-2xl font-bold text-midnight">
                  Application Instructions
                </h2>
                <ol className="mt-4 space-y-3">
                  {product.usageInstructions.map((step, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-midnight-soft">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-ice-blue text-xs font-bold text-ocean">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
                <div className="mt-5 rounded-xl bg-botanical p-4 text-xs leading-relaxed text-white">
                  <strong className="text-fresh-lime">Drying &amp; Application Note:</strong>{' '}
                  {product.applicationGuidance}
                </div>
              </Card>

              <Card>
                <h2 className="font-display text-2xl font-bold text-midnight">
                  Verified Ingredients &amp; Suitability Notes
                </h2>
                <div className="mt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-muted">
                    Verified Ingredients
                  </p>
                  {product.verifiedIngredients.length > 0 ? (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {product.verifiedIngredients.map((ing) => (
                        <Badge key={ing} tone="ocean">
                          {ing}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 rounded-xl border border-soft-border bg-ice-blue/60 p-3 text-xs text-slate-muted">
                      Verified ingredient information is currently unavailable in this catalog
                      record. Please refer to physical packaging.
                    </p>
                  )}
                </div>

                <div className="mt-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-muted">
                    Suitability Boundaries
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {product.limitations.map((lim, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-xs text-midnight-soft">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                        <span>{lim}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            </div>

            <Card>
              <h2 className="font-display text-2xl font-bold text-midnight">
                Verified Benefits &amp; Suitability Breakdown
              </h2>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {product.capabilities.map((cap) => (
                  <div
                    key={cap.id}
                    className="rounded-xl border border-soft-border bg-soft-ivory p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-midnight">{cap.title}</span>
                      <Badge
                        tone={
                          cap.isVerified && cap.supportLevel === 'SUPPORTED'
                            ? 'lime'
                            : cap.supportLevel === 'NOT_SUPPORTED'
                              ? 'red'
                              : 'amber'
                        }
                      >
                        {cap.isVerified ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <ShieldX className="h-3 w-3" />
                        )}
                        {cap.isVerified ? 'Verified' : 'Unverified'}
                      </Badge>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-muted">
                      {cap.description}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}
      </PageTransition>
    </AppLayout>
  );
}
