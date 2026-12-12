import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { buildScopeWhere, resolveClientIdentity } from '../middleware/clientIdentity';
import { AppError } from '../middleware/errorHandler';

const router = Router();

router.use(resolveClientIdentity);

router.get('/discover', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      productType,
      fragranceProfile,
      feature,
      ingredient,
      requirement,
      search,
    } = req.query;

    const allActive = await prisma.product.findMany({
      where: { isActive: true },
      include: {
        capabilities: { orderBy: { createdAt: 'asc' } },
        faqs: { orderBy: { sortOrder: 'asc' } },
      },
      orderBy: { createdAt: 'asc' },
    });

    const facets = {
      productTypes: Array.from(new Set(allActive.map((p) => p.productType))).sort(),
      fragranceProfiles: Array.from(new Set(allActive.map((p) => p.fragranceProfile))).sort(),
      features: Array.from(new Set(allActive.flatMap((p) => p.features))).sort(),
      verifiedIngredients: Array.from(
        new Set(allActive.flatMap((p) => p.verifiedIngredients))
      ).sort(),
      usageRequirements: Array.from(
        new Set(allActive.flatMap((p) => p.usageRequirements))
      ).sort(),
    };

    let filtered = allActive;

    if (typeof productType === 'string' && productType !== 'all') {
      filtered = filtered.filter((p) => p.productType === productType);
    }
    if (typeof fragranceProfile === 'string' && fragranceProfile !== 'all') {
      filtered = filtered.filter((p) => p.fragranceProfile === fragranceProfile);
    }
    if (typeof feature === 'string' && feature !== 'all') {
      filtered = filtered.filter((p) => p.features.includes(feature));
    }
    if (typeof ingredient === 'string' && ingredient !== 'all') {
      filtered = filtered.filter((p) => p.verifiedIngredients.includes(ingredient));
    }
    if (typeof requirement === 'string' && requirement !== 'all') {
      filtered = filtered.filter((p) => p.usageRequirements.includes(requirement));
    }
    if (typeof search === 'string' && search.trim().length > 0) {
      const q = search.trim().toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q)
      );
    }

    const saved = await prisma.savedProduct.findMany({
      where: buildScopeWhere(req),
      select: { productId: true },
    });

    res.json({
      products: filtered,
      facets,
      savedProductIds: saved.map((s) => s.productId),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/saved-products', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const saved = await prisma.savedProduct.findMany({
      where: buildScopeWhere(req),
      include: {
        product: {
          include: {
            capabilities: { orderBy: { createdAt: 'asc' } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ savedProducts: saved });
  } catch (err) {
    next(err);
  }
});

const saveProductSchema = z.object({
  productId: z.string().trim().min(1),
});

router.post('/saved-products', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = saveProductSchema.parse(req.body);
    const product = await prisma.product.findUnique({ where: { id: parsed.productId } });
    if (!product) throw new AppError('Product not found.', 404);

    const scope = buildScopeWhere(req);
    const existing = await prisma.savedProduct.findFirst({
      where: { ...scope, productId: product.id },
    });

    if (existing) {
      res.json({ savedProduct: existing });
      return;
    }

    const savedProduct = await prisma.savedProduct.create({
      data: {
        userId: req.clientScope?.userId ?? null,
        sessionToken: req.clientScope?.sessionToken ?? null,
        productId: product.id,
      },
      include: { product: true },
    });

    res.status(201).json({ savedProduct });
  } catch (err) {
    next(err);
  }
});

router.delete(
  '/saved-products/:productId',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const scope = buildScopeWhere(req);
      await prisma.savedProduct.deleteMany({
        where: { ...scope, productId: String(req.params.productId) },
      });
      res.json({ message: 'Removed from saved products.' });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
