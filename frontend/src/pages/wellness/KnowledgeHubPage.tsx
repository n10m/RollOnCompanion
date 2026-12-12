import { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Clock } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { KnowledgeArticle } from '../../types';
import { AppLayout } from '../../components/layout/AppLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { PageTransition } from '../../components/ui/PageTransition';
import { useToast } from '../../context/ToastContext';

export function KnowledgeHubPage() {
  const { showToast } = useToast();
  const [articles, setArticles] = useState<KnowledgeArticle[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiRequest<{ articles: KnowledgeArticle[] }>('/knowledge');
        if (!active) return;
        setArticles(res.articles);
        if (res.articles.length > 0) setSelectedId(res.articles[0].id);
      } catch (err) {
        if (active) {
          showToast(
            err instanceof Error ? err.message : 'Unable to load Knowledge Hub.',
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

  const categories = ['All', ...Array.from(new Set(articles.map((a) => a.category)))];
  const visibleArticles =
    categoryFilter === 'All'
      ? articles
      : articles.filter((a) => a.category === categoryFilter);
  const currentArticle =
    visibleArticles.find((a) => a.id === selectedId) ?? visibleArticles[0] ?? null;

  return (
    <AppLayout>
      <section className="bg-botanical text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <Badge tone="lime" className="mb-3">
              <BookOpen className="h-3.5 w-3.5" />
              Product Intelligence · Knowledge Hub
            </Badge>
            <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Underarm Care <span className="text-fresh-lime">Knowledge Hub</span>
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-white/80">
              Clear, verified skincare education on deodorants, antiperspirants,
              pigmentation-focused care, product application timing, and gentle daily underarm care.
            </p>
          </div>
        </div>
      </section>

      <PageTransition className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {loading ? (
          <PageSkeleton />
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
                    categoryFilter === cat
                      ? 'border-ocean bg-ocean text-white shadow-sm'
                      : 'border-soft-border bg-white text-midnight hover:border-ocean/40 hover:bg-ice-blue/50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid gap-7 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-5">
                {visibleArticles.map((art) => {
                  const active = art.id === currentArticle?.id;
                  return (
                    <button
                      key={art.id}
                      type="button"
                      onClick={() => setSelectedId(art.id)}
                      className={`w-full rounded-2xl border p-4 text-left transition-all ${
                        active
                          ? 'border-ocean bg-white shadow-card ring-1 ring-ocean/20'
                          : 'border-soft-border bg-white/80 hover:border-ocean/30 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge tone={active ? 'ocean' : 'ice'}>{art.category}</Badge>
                        <span className="flex items-center gap-1 text-[11px] text-slate-muted">
                          <Clock className="h-3 w-3" /> {art.readTime}
                        </span>
                      </div>
                      <h2 className="mt-2.5 font-display text-lg font-bold text-midnight">
                        {art.title}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-slate-muted">
                        {art.summary}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-7">
                {currentArticle && (
                  <Card className="p-7 sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-soft-border pb-4">
                      <Badge tone="ice">{currentArticle.category}</Badge>
                      <span className="flex items-center gap-1 text-xs text-slate-muted">
                        <Clock className="h-3.5 w-3.5" /> {currentArticle.readTime}
                      </span>
                    </div>

                    <h2 className="mt-4 font-display text-2xl font-bold text-midnight sm:text-3xl">
                      {currentArticle.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-muted">
                      {currentArticle.summary}
                    </p>

                    <div className="mt-6 rounded-2xl border border-soft-border bg-ice-blue p-5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-ocean">
                        Key Takeaways
                      </p>
                      <ul className="mt-3 space-y-2">
                        {currentArticle.keyTakeaways.map((pt) => (
                          <li
                            key={pt}
                            className="flex items-start gap-2.5 text-xs leading-relaxed text-midnight"
                          >
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ocean" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 space-y-5">
                      {currentArticle.sections.map((sec) => (
                        <div key={sec.heading}>
                          <h3 className="font-display text-xl font-bold text-midnight">
                            {sec.heading}
                          </h3>
                          <p className="mt-1.5 text-sm leading-relaxed text-slate-muted">
                            {sec.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  </Card>
                )}
              </div>
            </div>
          </div>
        )}
      </PageTransition>
    </AppLayout>
  );
}
