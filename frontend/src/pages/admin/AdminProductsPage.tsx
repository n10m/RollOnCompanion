import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  PackageCheck,
  Plus,
  ShieldCheck,
  ShieldX,
  Trash2,
} from 'lucide-react';
import { apiRequest, ApiError } from '../../lib/api';
import { CONCERN_OPTIONS, EXPECTATION_OPTIONS } from '../../lib/constants';
import { Product, ProductCapability, ProductFaq } from '../../types';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { PageTransition } from '../../components/ui/PageTransition';
import { useToast } from '../../context/ToastContext';

const CONCERN_TAGS = [
  ...CONCERN_OPTIONS.map((o) => ({ value: o.value, label: o.label })),
  ...EXPECTATION_OPTIONS.map((o) => ({ value: o.value, label: o.label })),
];

export function AdminProductsPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedId, setSelectedId] = useState('');

  // Product modal
  const [prodModalOpen, setProdModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [savingProd, setSavingProd] = useState(false);

  const [pName, setPName] = useState('');
  const [pBrand, setPBrand] = useState('');
  const [pCategory, setPCategory] = useState('Cosmetic Underarm Roll-On');
  const [pShortDesc, setPShortDesc] = useState('');
  const [pOverview, setPOverview] = useState('');
  const [pVerSummary, setPVerSummary] = useState('');
  const [pInstructions, setPInstructions] = useState('');
  const [pAppGuidance, setPAppGuidance] = useState('');
  const [pLimitations, setPLimitations] = useState('');
  const [pVerified, setPVerified] = useState(true);
  const [pAntiperspirant, setPAntiperspirant] = useState(false);
  const [pAntiVerified, setPAntiVerified] = useState(false);
  const [pActive, setPActive] = useState(true);

  // Capability modal
  const [capModalOpen, setCapModalOpen] = useState(false);
  const [editingCap, setEditingCap] = useState<ProductCapability | null>(null);
  const [capTag, setCapTag] = useState('body_odour');
  const [capTitle, setCapTitle] = useState('');
  const [capDesc, setCapDesc] = useState('');
  const [capSupport, setCapSupport] = useState<ProductCapability['supportLevel']>('SUPPORTED');
  const [capVerified, setCapVerified] = useState(true);
  const [capSource, setCapSource] = useState('');
  const [savingCap, setSavingCap] = useState(false);

  // FAQ modal
  const [faqModalOpen, setFaqModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<ProductFaq | null>(null);
  const [faqQ, setFaqQ] = useState('');
  const [faqA, setFaqA] = useState('');
  const [faqVerified, setFaqVerified] = useState(true);
  const [faqOrder, setFaqOrder] = useState(1);
  const [savingFaq, setSavingFaq] = useState(false);

  // Delete confirm
  const [deleteCap, setDeleteCap] = useState<ProductCapability | null>(null);
  const [deleteFaq, setDeleteFaq] = useState<ProductFaq | null>(null);

  const loadProducts = async () => {
    try {
      const res = await apiRequest<{ products: Product[] }>('/admin/products');
      setProducts(res.products);
      if (res.products.length > 0 && !res.products.some((p) => p.id === selectedId)) {
        setSelectedId(res.products[0].id);
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to load product catalog.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const selectedProduct = products.find((p) => p.id === selectedId) ?? products[0] ?? null;

  const openAddProduct = () => {
    setEditingProduct(null);
    setPName('');
    setPBrand('');
    setPCategory('Cosmetic Underarm Roll-On');
    setPShortDesc('');
    setPOverview('');
    setPVerSummary('Verified cosmetic record. Clinical claims not verified unless documented.');
    setPInstructions('Apply 1–2 thin swipes onto clean, dry underarms.\nAllow to dry before dressing.');
    setPAppGuidance('Wait 2–3 minutes before wearing fitted garments.');
    setPLimitations('Cosmetic product only — does not treat medical conditions.');
    setPVerified(true);
    setPAntiperspirant(false);
    setPAntiVerified(false);
    setPActive(true);
    setProdModalOpen(true);
  };

  const openEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setPName(prod.name);
    setPBrand(prod.brand);
    setPCategory(prod.category);
    setPShortDesc(prod.shortDescription);
    setPOverview(prod.overview);
    setPVerSummary(prod.verificationSummary);
    setPInstructions(prod.usageInstructions.join('\n'));
    setPAppGuidance(prod.applicationGuidance);
    setPLimitations(prod.limitations.join('\n'));
    setPVerified(prod.isVerifiedProduct);
    setPAntiperspirant(prod.isAntiperspirant);
    setPAntiVerified(prod.antiperspirantVerified);
    setPActive(prod.isActive);
    setProdModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProd(true);
    try {
      const payload = {
        name: pName.trim(),
        brand: pBrand.trim(),
        category: pCategory.trim(),
        shortDescription: pShortDesc.trim(),
        overview: pOverview.trim(),
        verificationSummary: pVerSummary.trim(),
        usageInstructions: pInstructions
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        applicationGuidance: pAppGuidance.trim(),
        limitations: pLimitations
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        isVerifiedProduct: pVerified,
        isAntiperspirant: pAntiperspirant,
        antiperspirantVerified: pAntiperspirant ? pAntiVerified : false,
        isActive: pActive,
      };

      if (editingProduct) {
        await apiRequest(`/admin/products/${editingProduct.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Product updated.', 'success');
      } else {
        const res = await apiRequest<{ product: Product }>('/admin/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setSelectedId(res.product.id);
        showToast('New product added to database.', 'success');
      }
      setProdModalOpen(false);
      await loadProducts();
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Unable to save product.',
        'error'
      );
    } finally {
      setSavingProd(false);
    }
  };

  const handleToggleActive = async (prod: Product) => {
    try {
      await apiRequest(`/admin/products/${prod.id}`, {
        method: 'PUT',
        body: JSON.stringify({ isActive: !prod.isActive }),
      });
      showToast(
        `${prod.name} is now ${!prod.isActive ? 'active' : 'inactive'}.`,
        'success'
      );
      await loadProducts();
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Failed to toggle product status.',
        'error'
      );
    }
  };

  const openCapModal = (cap?: ProductCapability) => {
    if (cap) {
      setEditingCap(cap);
      setCapTag(cap.concernTag);
      setCapTitle(cap.title);
      setCapDesc(cap.description);
      setCapSupport(cap.supportLevel);
      setCapVerified(cap.isVerified);
      setCapSource(cap.sourceNote || '');
    } else {
      setEditingCap(null);
      setCapTag('body_odour');
      setCapTitle('');
      setCapDesc('');
      setCapSupport('SUPPORTED');
      setCapVerified(true);
      setCapSource('');
    }
    setCapModalOpen(true);
  };

  const handleSaveCap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    setSavingCap(true);
    try {
      const payload = {
        concernTag: capTag,
        title: capTitle.trim(),
        description: capDesc.trim(),
        supportLevel: capSupport,
        isVerified: capVerified,
        sourceNote: capSource.trim() || null,
      };
      if (editingCap) {
        await apiRequest(`/admin/capabilities/${editingCap.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Capability updated.', 'success');
      } else {
        await apiRequest(`/admin/products/${selectedProduct.id}/capabilities`, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('Verified capability added.', 'success');
      }
      setCapModalOpen(false);
      await loadProducts();
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Unable to save capability.',
        'error'
      );
    } finally {
      setSavingCap(false);
    }
  };

  const openFaqModal = (faq?: ProductFaq) => {
    if (faq) {
      setEditingFaq(faq);
      setFaqQ(faq.question);
      setFaqA(faq.answer);
      setFaqVerified(faq.isVerified);
      setFaqOrder(faq.sortOrder);
    } else {
      setEditingFaq(null);
      setFaqQ('');
      setFaqA('');
      setFaqVerified(true);
      setFaqOrder((selectedProduct?.faqs.length ?? 0) + 1);
    }
    setFaqModalOpen(true);
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    setSavingFaq(true);
    try {
      const payload = {
        question: faqQ.trim(),
        answer: faqA.trim(),
        isVerified: faqVerified,
        sortOrder: Number(faqOrder),
      };
      if (editingFaq) {
        await apiRequest(`/admin/faqs/${editingFaq.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('FAQ updated.', 'success');
      } else {
        await apiRequest(`/admin/products/${selectedProduct.id}/faqs`, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('FAQ added.', 'success');
      }
      setFaqModalOpen(false);
      await loadProducts();
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Unable to save FAQ.',
        'error'
      );
    } finally {
      setSavingFaq(false);
    }
  };

  if (loading) return <PageSkeleton />;

  return (
    <PageTransition className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Badge tone="ice" className="mb-2">
            <PackageCheck className="h-3.5 w-3.5" />
            Database Catalog Management
          </Badge>
          <h1 className="font-display text-3xl font-bold text-midnight">
            Product Information &amp; Verification
          </h1>
          <p className="mt-1 text-sm text-slate-muted">
            Manage products, verified capabilities, usage instructions, and FAQs without modifying source code.
          </p>
        </div>
        <Button onClick={openAddProduct}>
          <Plus className="h-4 w-4" />
          Add Product
        </Button>
      </div>

      {/* Product Selector Pills */}
      <div className="flex flex-wrap gap-2.5">
        {products.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setSelectedId(p.id)}
            className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all ${
              selectedProduct?.id === p.id
                ? 'border-ocean bg-ocean text-white shadow-sm'
                : 'border-soft-border bg-white text-midnight hover:border-ocean/40 hover:bg-ice-blue/40'
            }`}
          >
            <span>{p.name}</span>
            {!p.isActive && (
              <span className="rounded-md bg-red-100 px-1.5 py-0.5 text-[10px] text-red-800">
                Inactive
              </span>
            )}
          </button>
        ))}
      </div>

      {selectedProduct && (
        <div className="space-y-6">
          {/* Selected Product Summary */}
          <Card>
            <div className="flex flex-col justify-between gap-4 border-b border-soft-border pb-4 sm:flex-row sm:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-2xl font-bold text-midnight">
                    {selectedProduct.name}
                  </h2>
                  <Badge tone={selectedProduct.isActive ? 'lime' : 'red'}>
                    {selectedProduct.isActive ? 'Active in Catalog' : 'Deactivated'}
                  </Badge>
                  <Badge tone={selectedProduct.antiperspirantVerified ? 'botanical' : 'amber'}>
                    {selectedProduct.antiperspirantVerified
                      ? 'Verified Antiperspirant'
                      : 'Not Verified Antiperspirant'}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-slate-muted">
                  {selectedProduct.brand} · {selectedProduct.category}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => openEditProduct(selectedProduct)}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit Product Details
                </Button>
                <Button
                  size="sm"
                  variant={selectedProduct.isActive ? 'ghost' : 'secondary'}
                  onClick={() => handleToggleActive(selectedProduct)}
                >
                  {selectedProduct.isActive ? 'Deactivate' : 'Activate'}
                </Button>
              </div>
            </div>

            <div className="mt-4 grid gap-5 lg:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-muted">
                  Overview
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-muted">
                  {selectedProduct.overview}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-muted">
                  Application Guidance
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-muted">
                  {selectedProduct.applicationGuidance}
                </p>
              </div>
            </div>
          </Card>

          {/* Capabilities Management */}
          <Card>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-display text-2xl font-bold text-midnight">
                  Product Capabilities ({selectedProduct.capabilities.length})
                </h3>
                <p className="text-xs text-slate-muted">
                  Used directly by the customer recommendation engine.
                </p>
              </div>
              <Button size="sm" onClick={() => openCapModal()}>
                <Plus className="h-3.5 w-3.5" />
                Add Capability
              </Button>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {selectedProduct.capabilities.map((cap) => (
                <div
                  key={cap.id}
                  className="flex flex-col justify-between rounded-2xl border border-soft-border bg-ice-blue/40 p-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-midnight">{cap.title}</span>
                      <Badge tone={cap.isVerified ? 'botanical' : 'amber'}>
                        {cap.isVerified ? (
                          <ShieldCheck className="h-3 w-3" />
                        ) : (
                          <ShieldX className="h-3 w-3" />
                        )}
                        {cap.isVerified ? 'Verified' : 'Unverified'} · {cap.supportLevel}
                      </Badge>
                    </div>
                    <p className="mt-1 text-[11px] font-medium text-ocean">
                      Tag: {cap.concernTag}
                    </p>
                    <p className="mt-1.5 text-xs text-slate-muted">{cap.description}</p>
                  </div>
                  <div className="mt-3 flex justify-end gap-2 border-t border-soft-border pt-2">
                    <Button size="sm" variant="ghost" onClick={() => openCapModal(cap)}>
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-red-700 hover:bg-red-50"
                      onClick={() => setDeleteCap(cap)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* FAQs Management */}
          <Card>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-display text-2xl font-bold text-midnight">
                  Product FAQs ({selectedProduct.faqs.length})
                </h3>
                <p className="text-xs text-slate-muted">
                  Displayed on the public and customer Product Guide pages.
                </p>
              </div>
              <Button size="sm" onClick={() => openFaqModal()}>
                <Plus className="h-3.5 w-3.5" />
                Add FAQ
              </Button>
            </div>

            <div className="space-y-3">
              {selectedProduct.faqs.map((faq) => (
                <div
                  key={faq.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-soft-border bg-ice-blue/40 p-4 sm:flex-row sm:items-start"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-midnight">{faq.question}</span>
                      <Badge tone={faq.isVerified ? 'botanical' : 'amber'}>
                        {faq.isVerified ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : null}
                        {faq.isVerified ? 'Verified' : 'Unverified'}
                      </Badge>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-muted">
                      {faq.answer}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button size="sm" variant="ghost" onClick={() => openFaqModal(faq)}>
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-red-700 hover:bg-red-50"
                      onClick={() => setDeleteFaq(faq)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Add/Edit Product Modal */}
      <Modal
        open={prodModalOpen}
        onClose={() => setProdModalOpen(false)}
        title={editingProduct ? 'Edit Product' : 'Add New Product'}
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSaveProduct} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Product Name *</label>
              <input
                required
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                className="w-full rounded-xl border border-soft-border px-3 py-2 text-sm text-midnight focus:border-ocean focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Brand *</label>
              <input
                required
                value={pBrand}
                onChange={(e) => setPBrand(e.target.value)}
                className="w-full rounded-xl border border-soft-border px-3 py-2 text-sm text-midnight focus:border-ocean focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Category *</label>
            <input
              required
              value={pCategory}
              onChange={(e) => setPCategory(e.target.value)}
              className="w-full rounded-xl border border-beige-dark px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Short Description *</label>
            <textarea
              required
              rows={2}
              value={pShortDesc}
              onChange={(e) => setPShortDesc(e.target.value)}
              className="w-full rounded-xl border border-beige-dark px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Detailed Overview *</label>
            <textarea
              required
              rows={3}
              value={pOverview}
              onChange={(e) => setPOverview(e.target.value)}
              className="w-full rounded-xl border border-beige-dark px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Verification Summary *</label>
            <textarea
              required
              rows={2}
              value={pVerSummary}
              onChange={(e) => setPVerSummary(e.target.value)}
              className="w-full rounded-xl border border-beige-dark px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">
              Usage Instructions (one per line) *
            </label>
            <textarea
              required
              rows={3}
              value={pInstructions}
              onChange={(e) => setPInstructions(e.target.value)}
              className="w-full rounded-xl border border-beige-dark px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Application Guidance *</label>
            <textarea
              required
              rows={2}
              value={pAppGuidance}
              onChange={(e) => setPAppGuidance(e.target.value)}
              className="w-full rounded-xl border border-beige-dark px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">
              Limitations (one per line)
            </label>
            <textarea
              rows={3}
              value={pLimitations}
              onChange={(e) => setPLimitations(e.target.value)}
              className="w-full rounded-xl border border-beige-dark px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-5 rounded-xl bg-ice-blue p-3.5 text-xs font-medium text-midnight">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={pVerified}
                onChange={(e) => setPVerified(e.target.checked)}
              />
              Verified Product Record
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={pAntiperspirant}
                onChange={(e) => setPAntiperspirant(e.target.checked)}
              />
              Is Antiperspirant
            </label>
            {pAntiperspirant && (
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={pAntiVerified}
                  onChange={(e) => setPAntiVerified(e.target.checked)}
                />
                Antiperspirant Documentation Verified
              </label>
            )}
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={pActive}
                onChange={(e) => setPActive(e.target.checked)}
              />
              Active
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" type="button" onClick={() => setProdModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={savingProd}>
              Save Product
            </Button>
          </div>
        </form>
      </Modal>

      {/* Capability Modal */}
      <Modal
        open={capModalOpen}
        onClose={() => setCapModalOpen(false)}
        title={editingCap ? 'Edit Capability' : 'Add Product Capability'}
      >
        <form onSubmit={handleSaveCap} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Concern / Expectation Tag</label>
              <select
                value={capTag}
                onChange={(e) => setCapTag(e.target.value)}
                className="w-full rounded-xl border border-soft-border px-3 py-2 text-sm text-midnight focus:border-ocean focus:outline-none"
              >
                {CONCERN_TAGS.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Support Level</label>
              <select
                value={capSupport}
                onChange={(e) =>
                  setCapSupport(e.target.value as ProductCapability['supportLevel'])
                }
                className="w-full rounded-xl border border-soft-border px-3 py-2 text-sm text-midnight focus:border-ocean focus:outline-none"
              >
                <option value="SUPPORTED">SUPPORTED</option>
                <option value="LIMITED">LIMITED</option>
                <option value="NOT_SUPPORTED">NOT_SUPPORTED</option>
                <option value="UNVERIFIED">UNVERIFIED</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Title *</label>
            <input
              required
              value={capTitle}
              onChange={(e) => setCapTitle(e.target.value)}
              className="w-full rounded-xl border border-beige-dark px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Description *</label>
            <textarea
              required
              rows={3}
              value={capDesc}
              onChange={(e) => setCapDesc(e.target.value)}
              className="w-full rounded-xl border border-beige-dark px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Source / Verification Note</label>
            <input
              value={capSource}
              onChange={(e) => setCapSource(e.target.value)}
              className="w-full rounded-xl border border-beige-dark px-3 py-2 text-sm"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={capVerified}
              onChange={(e) => setCapVerified(e.target.checked)}
            />
            Verified by documentation
          </label>

          <div className="flex justify-end gap-3">
            <Button variant="outline" type="button" onClick={() => setCapModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={savingCap}>
              Save Capability
            </Button>
          </div>
        </form>
      </Modal>

      {/* FAQ Modal */}
      <Modal
        open={faqModalOpen}
        onClose={() => setFaqModalOpen(false)}
        title={editingFaq ? 'Edit FAQ' : 'Add Product FAQ'}
      >
        <form onSubmit={handleSaveFaq} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold">Question *</label>
            <input
              required
              value={faqQ}
              onChange={(e) => setFaqQ(e.target.value)}
              className="w-full rounded-xl border border-beige-dark px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Answer *</label>
            <textarea
              required
              rows={4}
              value={faqA}
              onChange={(e) => setFaqA(e.target.value)}
              className="w-full rounded-xl border border-beige-dark px-3 py-2 text-sm"
            />
          </div>
          <div className="flex items-center justify-between gap-4">
            <label className="flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={faqVerified}
                onChange={(e) => setFaqVerified(e.target.checked)}
              />
              Verified Answer
            </label>
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold">Order</label>
              <input
                type="number"
                value={faqOrder}
                onChange={(e) => setFaqOrder(Number(e.target.value))}
                className="w-20 rounded-xl border border-soft-border px-2.5 py-1.5 text-sm text-midnight"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" type="button" onClick={() => setFaqModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={savingFaq}>
              Save FAQ
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteCap)}
        onClose={() => setDeleteCap(null)}
        title="Delete Capability"
        message="Remove this capability record from the product?"
        onConfirm={async () => {
          if (!deleteCap) return;
          await apiRequest(`/admin/capabilities/${deleteCap.id}`, { method: 'DELETE' });
          setDeleteCap(null);
          showToast('Capability deleted.', 'success');
          await loadProducts();
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteFaq)}
        onClose={() => setDeleteFaq(null)}
        title="Delete FAQ"
        message="Remove this FAQ from the product guide?"
        onConfirm={async () => {
          if (!deleteFaq) return;
          await apiRequest(`/admin/faqs/${deleteFaq.id}`, { method: 'DELETE' });
          setDeleteFaq(null);
          showToast('FAQ deleted.', 'success');
          await loadProducts();
        }}
      />
    </PageTransition>
  );
}
