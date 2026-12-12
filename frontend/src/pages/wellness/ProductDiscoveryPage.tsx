import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Compass,
  GitCompare,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { apiRequest, ApiError } from '../../lib/api';
import { DiscoveryFacets, Product } from '../../types';
import { AppLayout } from '../../components/layout/AppLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { PageTransition } from '../../components/ui/PageTransition';
import { useToast } from '../../context/ToastContext';

const REQUIREMENT_LABELS: Record<string, string> = {
  body_odour_management: 'Body Odour Management',
  sweat_reduction: 'Sweat Reduction',
  pigmentation_focused_care: 'Pigmentation-Focused Care',
  quick_drying: 'Quick-Drying',
  non_sticky: 'Non-Sticky Application',
  skin_sensitivity: 'Sensitive-Skin Focus',
};

export function ProductDiscoveryPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [facets, setFacets] = useState<DiscoveryFacets>({
    productTypes: [],
    fragranceProfiles: [],
    features: [],
    verifiedIngredients: [],
    usageRequirements: [],
  });
  const [savedIds, setSavedIds] = useState<string[]>([]);

  const [search, setSearch] = useState('');
  const [productType, setProductType] = useState('all');
  const [fragranceProfile, setFragranceProfile] = useState('all');
  const [feature, setFeature] = useState('all');
  const [requirement, setRequirement] = useState('all');

  const fetchProducts = async () => {
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (productType !== 'all') params.set('productType', productType);
      if (fragranceProfile !== 'all') params.set('fragranceProfile', fragranceProfile);
      if (feature !== 'all') params.set('feature', feature);
      if (requirement !== 'all') params.set('requirement', requirement);

      const res = await apiRequest<{
        products: Product[];
        facets: DiscoveryFacets;
        savedProductIds: string[];
      }>(`/discovery/discover?${params.toString()}`);

      setProducts(res.products);
      setFacets(res.facets);
      setSavedIds(res.savedProductIds);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to load Product Explorer.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [productType, fragranceProfile, feature, requirement]);

  const toggleSave = async (prodId: string) => {
    const isSaved = savedIds.includes(prodId);
    try {
      if (isSaved) {
        await apiRequest(`/discovery/saved-products/${prodId}`, { method: 'DELETE' });
        setSavedIds((prev) => prev.filter((id) => id !== prodId));
        showToast('Removed from My Saved Products.', 'info');
      } else {
        await apiRequest('/discovery/saved-products', {
          method: 'POST',
          body: JSON.stringify({ productId: prodId }),
        });
        setSavedIds((prev) => [...prev, prodId]);
        showToast('Saved to My Saved Products.', 'success');
      }
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Unable to update saved products.',
        'error'
      );
    }
  };

  const resetFilters = () => {
    setSearch('');
    setProductType('all');
    setFragranceProfile('all');
    setFeature('all');
    setRequirement('all');
  };

  return (
    <AppLayout>
      {/* Ice Blue Discovery Banner */}
      <section className="border-b border-soft-border bg-ice-blue">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 py-10 sm:flex-row sm:items-end sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <Badge tone="ocean" className="mb-3">
              <Compass className="h-3.5 w-3.5" />
              PRODUCT INTELLIGENCE · EXPLORER
            </Badge>
            <h1 className="font-display text-3xl font-extrabold text-midnight sm:text-4xl">
              Product Explorer
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-muted">
              Browse underarm-care products, review verified characteristics and ingredient
              disclosures, and inspect usage instructions.
            </p>
          </div>
          <Button variant="primary" onClick={() => navigate('/compare')}>
            <GitCompare className="h-4 w-4" />
            Compare Products
          </Button>
        </div>
      </section>

      <PageTransition className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {loading ? (
          <PageSkeleton />
        ) : (
          <div className="space-y-8">
            <Card className="p-5">
              <div className="grid gap-3.5 md:grid-cols-3 lg:grid-cols-6">
                <div className="lg:col-span-2">
                  <label htmlFor="exp-search" className="mb-1 block text-xs text-slate-muted">
                    Search
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-muted" />
                      <input
                        id="exp-search"
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') fetchProducts();
                        }}
                        placeholder="Search products..."
                        className="w-full rounded-xl border border-soft-border bg-white py-2 pl-9 pr-3 text-xs text-midnight focus:border-ocean focus:outline-none"
                      />
                    </div>
                    <Button size="sm" variant="primary" onClick={fetchProducts}>
                      Go
                    </Button>
                  </div>
                </div>

                <div>
                  <label htmlFor="e-type" className="mb-1 block text-xs text-slate-muted">
                    Product Type
                  </label>
                  <select
                    id="e-type"
                    value={productType}
                    onChange={(e) => setProductType(e.target.value)}
                    className="w-full rounded-xl border border-soft-border bg-white px-3 py-2 text-xs text-midnight"
                  >
                    <option value="all">All Types</option>
                    {facets.productTypes.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="e-frag" className="mb-1 block text-xs text-slate-muted">
                    Fragrance
                  </label>
                  <select
                    id="e-frag"
                    value={fragranceProfile}
                    onChange={(e) => setFragranceProfile(e.target.value)}
                    className="w-full rounded-xl border border-soft-border bg-white px-3 py-2 text-xs text-midnight"
                  >
                    <option value="all">All Profiles</option>
                    {facets.fragranceProfiles.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="e-feat" className="mb-1 block text-xs text-slate-muted">
                    Characteristic
                  </label>
                  <select
                    id="e-feat"
                    value={feature}
                    onChange={(e) => setFeature(e.target.value)}
                    className="w-full rounded-xl border border-soft-border bg-white px-3 py-2 text-xs text-midnight"
                  >
                    <option value="all">All Features</option>
                    {facets.features.map((feat) => (
                      <option key={feat} value={feat}>
                        {feat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="e-req" className="mb-1 block text-xs text-slate-muted">
                    Requirement
                  </label>
                  <select
                    id="e-req"
                    value={requirement}
                    onChange={(e) => setRequirement(e.target.value)}
                    className="w-full rounded-xl border border-soft-border bg-white px-3 py-2 text-xs text-midnight"
                  >
                    <option value="all">All Requirements</option>
                    {Object.entries(REQUIREMENT_LABELS).map(([val, lbl]) => (
                      <option key={val} value={val}>
                        {lbl}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {(productType !== 'all' ||
                fragranceProfile !== 'all' ||
                feature !== 'all' ||
                requirement !== 'all' ||
                search) && (
                <div className="mt-3 flex justify-end border-t border-soft-border pt-3">
                  <Button size="sm" variant="ghost" onClick={resetFilters}>
                    Reset Filters
                  </Button>
                </div>
              )}
            </Card>

            {products.length === 0 ? (
              <EmptyState
                icon={Compass}
                title="No verified products match those filters"
                description="Try resetting your filters or use Smart Product Matcher to inspect suitability scores."
                action={<Button onClick={resetFilters}>Reset Filters</Button>}
              />
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {products.map((prod) => {
                  const isSaved = savedIds.includes(prod.id);
                  return (
                    <Card key={prod.id} hoverable className="flex flex-col justify-between p-5">
                      <div>
                        <div className="relative mb-4 overflow-hidden rounded-xl border border-soft-border bg-ice-blue">
                          <img
                            src={prod.imageUrl || '/images/hero-rollon.jpg'}
                            alt={prod.name}
                            className="h-52 w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => toggleSave(prod.id)}
                            aria-label={isSaved ? 'Remove from saved' : 'Save product'}
                            className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-xl border shadow-sm transition-colors ${
                              isSaved
                                ? 'border-ocean bg-ocean text-white'
                                : 'border-soft-border bg-white text-slate-muted hover:text-ocean'
                            }`}
                          >
                            {isSaved ? (
                              <BookmarkCheck className="h-4 w-4" />
                            ) : (
                              <Bookmark className="h-4 w-4" />
                            )}
                          </button>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          <Badge tone="ocean">
                            <ShieldCheck className="h-3 w-3" />
                            {prod.productType}
                          </Badge>
                          <Badge tone="lime">{prod.fragranceProfile}</Badge>
                        </div>

                        <h2 className="mt-3 font-display text-xl font-bold text-midnight">
                          {prod.name}
                        </h2>
                        <p className="text-xs text-slate-muted">{prod.brand}</p>
                        <p className="mt-2 text-xs leading-relaxed text-midnight-soft">
                          {prod.shortDescription}
                        </p>

                        <div className="mt-3 rounded-xl bg-ice-blue px-3 py-2 text-[11px] text-slate-muted">
                          <strong className="text-midnight">Verified Ingredients:</strong>{' '}
                          {prod.verifiedIngredients.length > 0
                            ? prod.verifiedIngredients.join(', ')
                            : 'Unavailable in current catalog'}
                        </div>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-2 border-t border-soft-border pt-4">
                        <Link
                          to={`/products/${prod.slug}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ocean hover:underline"
                        >
                          Details &amp; Instructions
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => navigate(`/routine?productId=${prod.id}`)}
                        >
                          Use in Routine
                        </Button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </PageTransition>
    </AppLayout>
  );
}
