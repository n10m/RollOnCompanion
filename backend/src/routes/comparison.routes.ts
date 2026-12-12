import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { buildProductComparisonMatrix } from '../services/comparisonService';

const router = Router();

router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      include: { capabilities: { orderBy: { createdAt: 'asc' } } },
      orderBy: { createdAt: 'asc' },
    });

    const matrix = buildProductComparisonMatrix(products);
    res.json(matrix);
  } catch (err) {
    next(err);
  }
});

export default router;
