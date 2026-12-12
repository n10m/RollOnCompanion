import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  GitCompare,
  ShieldCheck,
  ShieldX,
  XCircle,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { ProductComparisonMatrix } from '../../types';
import { AppLayout } from '../../components/layout/AppLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { PageTransition } from '../../components/ui/PageTransition';
import { useToast } from '../../context/ToastContext';

const CAPABILITY_TAGS = [
  { tag: 'body_odour', label: 'Body Odour Management' },
  { tag: 'excessive_sweating', label: 'Sweat Reduction' },
  { tag: 'underarm_pigmentation', label: 'Pigmentation-Focused Care' },
  { tag: 'quick_drying', label: 'Quick-Drying Application' },
  { tag: 'non_sticky', label: 'Non-Sticky Finish' },
  { tag: 'skin_sensitivity', label: 'Sensitive-Skin Compatibility' },
];

export function ProductComparisonPage() {
  const { showToast } = useToast();
  const [matrix, setMatrix] = useState<ProductComparisonMatrix | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiRequest<ProductComparisonMatrix>('/compare');
        if (!active) return;
        setMatrix(res);
        setSelectedIds(res.products.slice(0, 3).map((p) => p.id));
      } catch (err) {
        if (active) {
          showToast(
            err instanceof Error ? err.message : 'Unable to load product comparison.',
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

  const toggleProduct = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const comparedProducts =
    matrix?.products.filter((p) => selectedIds.includes(p.id)) ?? [];

  return (
    <AppLayout>
      <section className="border-b border-soft-border bg-ice-blue">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <Badge tone="ocean" className="mb-3">
            <GitCompare className="h-3.5 w-3.5" />
            PRODUCT INTELLIGENCE · COMPARISON
          </Badge>
          <h1 className="font-display text-3xl font-extrabold text-midnight sm:text-4xl">
            Compare Products &amp; Capabilities Side-by-Side
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-muted">
            Compare verified product capabilities, ingredients status, deodorant versus
            antiperspirant roles, and suitability differences using live catalog records.
          </p>
        </div>
      </section>

      <PageTransition className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {loading || !matrix ? (
          <PageSkeleton />
        ) : (
          <div className="space-y-8">
            {/* Ocean Blue Selected Product Pills */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-semibold text-slate-muted">
                Include in comparison:
              </span>
              {matrix.products.map((prod) => {
                const active = selectedIds.includes(prod.id);
                return (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => toggleProduct(prod.id)}
                    className={`rounded-xl border px-4 py-2 text-xs font-semibold transition-all ${
                      active
                        ? 'border-ocean bg-ocean text-white shadow-sm'
                        : 'border-soft-border bg-white text-midnight hover:border-ocean'
                    }`}
                  >
                    {prod.name}
                  </button>
                );
              })}
            </div>

            <Card className="overflow-hidden p-0">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead className="border-b border-soft-border bg-ice-blue text-xs">
                    <tr>
                      <th className="w-52 px-6 py-4 font-bold uppercase tracking-wider text-midnight">
                        Attribute
                      </th>
                      {comparedProducts.map((p) => (
                        <th key={p.id} className="px-6 py-4">
                          <Link
                            to={`/products/${p.slug}`}
                            className="font-display text-base font-bold text-ocean hover:underline"
                          >
                            {p.name}
                          </Link>
                          <p className="mt-0.5 text-[11px] font-normal text-slate-muted">
                            {p.brand}
                          </p>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-soft-border text-xs">
                    <tr>
                      <td className="px-6 py-4 font-semibold text-midnight">Category</td>
                      {comparedProducts.map((p) => (
                        <td key={p.id} className="px-6 py-4">
                          <Badge tone={p.antiperspirantVerified ? 'ocean' : 'ice'}>
                            {p.productType}
                          </Badge>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-6 py-4 font-semibold text-midnight">
                        Antiperspirant Status
                      </td>
                      {comparedProducts.map((p) => (
                        <td key={p.id} className="px-6 py-4">
                          {p.antiperspirantVerified ? (
                            <span className="inline-flex items-center gap-1 font-semibold text-botanical">
                              <CheckCircle2 className="h-3.5 w-3.5 text-ocean" /> Verified
                              Antiperspirant
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-slate-muted">
                              <XCircle className="h-3.5 w-3.5" /> Deodorant Only
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-6 py-4 font-semibold text-midnight">Fragrance</td>
                      {comparedProducts.map((p) => (
                        <td key={p.id} className="px-6 py-4 text-midnight-soft">
                          {p.fragranceProfile}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-6 py-4 font-semibold text-midnight">
                        Verified Ingredients
                      </td>
                      {comparedProducts.map((p) => (
                        <td key={p.id} className="px-6 py-4 text-slate-muted">
                          {p.ingredientsStatus}
                        </td>
                      ))}
                    </tr>

                    {CAPABILITY_TAGS.map((row) => (
                      <tr key={row.tag} className="hover:bg-soft-ivory">
                        <td className="px-6 py-4 font-semibold text-midnight">{row.label}</td>
                        {comparedProducts.map((p) => {
                          const cap = p.capabilities.find((c) => c.concernTag === row.tag);
                          if (!cap) {
                            return (
                              <td key={p.id} className="px-6 py-4 text-slate-muted">
                                Unavailable
                              </td>
                            );
                          }
                          return (
                            <td key={p.id} className="px-6 py-4">
                              <div className="space-y-1">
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
                                    <ShieldCheck className="h-3 w-3" />
                                  ) : (
                                    <ShieldX className="h-3 w-3" />
                                  )}
                                  {cap.supportLevel.replace(/_/g, ' ')}
                                </Badge>
                                <p className="text-[11px] leading-snug text-slate-muted">
                                  {cap.description}
                                </p>
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            <Card className="overflow-hidden p-0">
              <div className="border-b border-soft-border bg-botanical px-6 py-4 text-white">
                <h2 className="font-display text-xl font-bold">
                  Deodorants vs. Antiperspirants
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-soft-border bg-ice-blue uppercase tracking-wider text-midnight">
                    <tr>
                      <th className="px-6 py-3">Dimension</th>
                      <th className="px-6 py-3">Deodorant</th>
                      <th className="px-6 py-3">Antiperspirant</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-soft-border">
                    {matrix.deodorantVsAntiperspirant.map((item) => (
                      <tr key={item.dimension}>
                        <td className="px-6 py-3.5 font-semibold text-midnight">
                          {item.dimension}
                        </td>
                        <td className="px-6 py-3.5 text-midnight-soft">{item.deodorant}</td>
                        <td className="px-6 py-3.5 text-midnight-soft">{item.antiperspirant}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}
      </PageTransition>
    </AppLayout>
  );
}
