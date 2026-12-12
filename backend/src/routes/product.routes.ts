import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { AppError } from '../middleware/errorHandler';

const router = Router();

router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      include: {
        capabilities: { orderBy: { createdAt: 'asc' } },
        faqs: { orderBy: { sortOrder: 'asc' } },
      },
      orderBy: { createdAt: 'asc' },
    });

    res.json({ products });
  } catch (err) {
    next(err);
  }
});

router.get('/:slug', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const product = await prisma.product.findFirst({
      where: { slug: String(req.params.slug), isActive: true },
      include: {
        capabilities: { orderBy: { createdAt: 'asc' } },
        faqs: { orderBy: { sortOrder: 'asc' } },
      },
    });

    if (!product) {
      throw new AppError('Product not found.', 404);
    }

    res.json({ product });
  } catch (err) {
    next(err);
  }
});

export default router;
