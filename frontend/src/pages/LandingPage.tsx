import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck2,
  CheckCircle2,
  Compass,
  GitCompare,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export function LandingPage() {
  const navigate = useNavigate();

  return (
    <AppLayout>
      {/* Hero Section — Deep Botanical Green (#123B35) with Fresh Lime Highlights */}
      <section className="bg-botanical text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-7"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-fresh-lime px-3.5 py-1 text-xs font-bold text-botanical">
              <Sparkles className="h-3.5 w-3.5" />
              SMART UNDERARM CARE ASSISTANT
            </span>

            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.5rem]">
              Natural wellness clarity meets{' '}
              <span className="text-fresh-lime">modern skincare intelligence.</span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
              RollOn Companion helps you discover compatible underarm-care products through
              verified attribute matching, build personalised daily routines with gentle
              application guidance, and compare products side-by-side.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Button size="lg" variant="primary" onClick={() => navigate('/matcher')}>
                Start Smart Product Matcher
                <ArrowRight className="h-4 w-4" />
              </Button>
              <button
                type="button"
                onClick={() => navigate('/routine')}
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
              >
                Build Care Routine
              </button>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-white/80">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-fresh-lime" />
                Verified suitability scoring
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-fresh-lime" />
                Actionable daily routines
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-fresh-lime" />
                Transparent product intelligence
              </span>
            </div>
          </motion.div>

          {/* Product Presentation Card on Pure White (#FFFFFF) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="lg:col-span-5"
          >
            <div className="rounded-2xl border border-white/15 bg-white p-4 text-midnight shadow-elevated">
              <img
                src="/images/hero-rollon.jpg"
                alt="Minimalist underarm roll-on skincare bottle"
                className="h-64 w-full rounded-xl object-cover sm:h-72"
              />
              <div className="mt-4 flex items-center justify-between gap-3">
                <div>
                  <span className="inline-block rounded-full bg-fresh-lime px-2.5 py-0.5 text-[11px] font-bold text-botanical">
                    Verified Catalog
                  </span>
                  <h2 className="mt-1.5 font-display text-xl font-bold text-midnight">
                    Match. Compare. Care.
                  </h2>
                </div>
                <Button size="sm" variant="primary" onClick={() => navigate('/matcher')}>
                  Match Now
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section 1: Smart Product Matcher Introduction (Soft Ivory #F8FAF7) */}
      <section className="bg-soft-ivory py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Badge tone="ocean" className="mb-3">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Primary Feature · 01
              </Badge>
              <h2 className="font-display text-3xl font-bold text-midnight sm:text-4xl">
                Smart Product Matcher
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-muted sm:text-base">
                Specify your exact priorities—from body odour management and sweat reduction to
                quick-drying application and sensitive-skin care—and see transparent suitability
                scores grounded strictly in verified product records.
              </p>
              <div className="mt-6">
                <Button variant="primary" onClick={() => navigate('/matcher')}>
                  Find Your Product Match
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {[
                {
                  title: 'Suitability Scoring',
                  desc: 'Weighted 0–100% score computed directly against verified product attributes.',
                  tag: 'Transparent',
                },
                {
                  title: 'Clear Match Reasoning',
                  desc: 'See exactly why a roll-on fits your priorities—and which requirements it cannot verify.',
                  tag: 'Verified Only',
                },
                {
                  title: 'Deodorant vs. Antiperspirant',
                  desc: 'Instantly distinguishes odour-management products from sweat-reducing formulas.',
                  tag: 'Clarity',
                },
                {
                  title: 'Direct Routine Handoff',
                  desc: 'Turn any matched product into a saved daily routine with one click.',
                  tag: 'Actionable',
                },
              ].map((item) => (
                <Card key={item.title} hoverable className="p-5">
                  <Badge tone="lime" className="mb-2.5">
                    {item.tag}
                  </Badge>
                  <h3 className="font-display text-lg font-bold text-midnight">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-muted">{item.desc}</p>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Personalised Care Routine Introduction (Ice Blue #EAF3F8) */}
      <section className="border-y border-soft-border bg-ice-blue py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <Badge tone="ocean" className="mb-3">
                <CalendarCheck2 className="h-3.5 w-3.5" />
                Core Solution · 02
              </Badge>
              <h2 className="font-display text-3xl font-bold text-midnight sm:text-4xl">
                Personalised Care Routine
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-muted sm:text-base">
                Generate, edit, and track a structured daily routine covering morning care,
                manufacturer-recommended quantity, drying guidance, daily hygiene, and reminders.
              </p>
            </div>
            <Button variant="primary" onClick={() => navigate('/routine')}>
              Open Care Routine
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '01',
                title: 'Morning Care & Prep',
                desc: 'Cleanse gently and towel-dry thoroughly before any product touches your skin.',
              },
              {
                step: '02',
                title: 'Measured Quantity',
                desc: 'Follow manufacturer-recommended 1–2 even swipes for a light, comfortable coat.',
              },
              {
                step: '03',
                title: 'Open Drying Window',
                desc: 'Allow 2–3 calm minutes of air-drying before putting on fitted fabrics.',
              },
              {
                step: '04',
                title: 'Reminders & Progress',
                desc: 'Set daily reminders, check off completed steps, and monitor your streak.',
              },
            ].map((card) => (
              <Card key={card.step} className="flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-fresh-lime text-xs font-bold text-botanical">
                      {card.step}
                    </span>
                    <div className="h-1.5 w-12 rounded-full bg-fresh-lime" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-midnight">
                    {card.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-muted">{card.desc}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Product Intelligence (Soft Ivory #F8FAF7) */}
      <section className="bg-soft-ivory py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Card className="grid items-center gap-8 p-7 lg:grid-cols-12 lg:p-10">
            <div className="lg:col-span-5">
              <img
                src="/images/ritual-linen.jpg"
                alt="Freshly folded ivory linen and natural skincare stones"
                className="h-64 w-full rounded-xl object-cover lg:h-72"
              />
            </div>
            <div className="lg:col-span-7">
              <Badge tone="ocean" className="mb-3">
                <Compass className="h-3.5 w-3.5" />
                Core Solution · 03
              </Badge>
              <h2 className="font-display text-3xl font-bold text-midnight">
                Product Intelligence Hub
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-muted sm:text-base">
                Explore every catalogued roll-on in Product Explorer, compare verified ingredients
                and capabilities side-by-side in Product Comparison, and deepen your skincare
                literacy in our Knowledge Hub.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Button variant="primary" onClick={() => navigate('/explorer')}>
                  Product Explorer
                </Button>
                <Button variant="secondary" onClick={() => navigate('/compare')}>
                  <GitCompare className="h-4 w-4" />
                  Compare Products
                </Button>
                <Link
                  to="/knowledge"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-ocean hover:underline"
                >
                  <BookOpen className="h-4 w-4" />
                  Knowledge Hub
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </section>
    </AppLayout>
  );
}
