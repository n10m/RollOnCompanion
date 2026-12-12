import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { CapabilitySupportLevel, UserRole } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { authenticate, requireRole } from '../middleware/auth';
import { sanitizeOptionalText, sanitizeStringArray, sanitizeText } from '../utils/sanitize';
import { AppError } from '../middleware/errorHandler';

const router = Router();

router.use(authenticate, requireRole(UserRole.ADMIN));

async function logAdminActivity(
  adminUserId: string,
  action: string,
  entityType: string,
  entityId: string,
  details?: Record<string, unknown>
) {
  await prisma.adminActivity.create({
    data: {
      adminUserId,
      action,
      entityType,
      entityId,
      details: (details as object) ?? undefined,
    },
  });
}

router.get('/products', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const products = await prisma.product.findMany({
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

const productSchema = z.object({
  name: z.string().trim().min(2).max(120),
  brand: z.string().trim().min(2).max(100),
  category: z.string().trim().min(2).max(80).default('Cosmetic Deodorant Roll-On'),
  shortDescription: z.string().trim().min(10).max(500),
  overview: z.string().trim().min(10).max(2500),
  isVerifiedProduct: z.boolean().default(true),
  verificationSummary: z.string().trim().min(5).max(1000),
  usageInstructions: z.array(z.string().trim().min(2)).min(1),
  applicationGuidance: z.string().trim().min(5).max(1500),
  limitations: z.array(z.string().trim().min(2)).default([]),
  isAntiperspirant: z.boolean().default(false),
  antiperspirantVerified: z.boolean().default(false),
  productType: z.string().trim().min(2).max(80).default('Cosmetic Deodorant Roll-On'),
  fragranceProfile: z.string().trim().min(2).max(80).default('Mild'),
  features: z.array(z.string().trim().min(2)).default([]),
  verifiedIngredients: z.array(z.string().trim().min(2)).default([]),
  usageRequirements: z.array(z.string().trim().min(2)).default([]),
  imageUrl: z.string().trim().max(300).nullable().optional(),
  isActive: z.boolean().default(true),
});

router.post('/products', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = productSchema.parse(req.body);
    const name = sanitizeText(parsed.name);
    const baseSlug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

    const product = await prisma.product.create({
      data: {
        slug,
        name,
        brand: sanitizeText(parsed.brand),
        category: sanitizeText(parsed.category),
        shortDescription: sanitizeText(parsed.shortDescription),
        overview: sanitizeText(parsed.overview),
        isVerifiedProduct: parsed.isVerifiedProduct,
        verificationSummary: sanitizeText(parsed.verificationSummary),
        usageInstructions: sanitizeStringArray(parsed.usageInstructions),
        applicationGuidance: sanitizeText(parsed.applicationGuidance),
        limitations: sanitizeStringArray(parsed.limitations),
        isAntiperspirant: parsed.isAntiperspirant,
        antiperspirantVerified: parsed.isAntiperspirant ? parsed.antiperspirantVerified : false,
        productType: sanitizeText(parsed.productType),
        fragranceProfile: sanitizeText(parsed.fragranceProfile),
        features: sanitizeStringArray(parsed.features),
        verifiedIngredients: sanitizeStringArray(parsed.verifiedIngredients),
        usageRequirements: sanitizeStringArray(parsed.usageRequirements),
        imageUrl: sanitizeOptionalText(parsed.imageUrl),
        isActive: parsed.isActive,
      },
      include: { capabilities: true, faqs: true },
    });

    await logAdminActivity(req.user!.id, 'CREATE_PRODUCT', 'Product', product.id, {
      name: product.name,
    });

    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
});

router.put('/products/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const existing = await prisma.product.findUnique({ where: { id: String(req.params.id) } });
    if (!existing) throw new AppError('Product not found.', 404);

    const parsed = productSchema.partial().parse(req.body);

    const product = await prisma.product.update({
      where: { id: existing.id },
      data: {
        ...(parsed.name ? { name: sanitizeText(parsed.name) } : {}),
        ...(parsed.brand ? { brand: sanitizeText(parsed.brand) } : {}),
        ...(parsed.category ? { category: sanitizeText(parsed.category) } : {}),
        ...(parsed.shortDescription
          ? { shortDescription: sanitizeText(parsed.shortDescription) }
          : {}),
        ...(parsed.overview ? { overview: sanitizeText(parsed.overview) } : {}),
        ...(parsed.isVerifiedProduct !== undefined
          ? { isVerifiedProduct: parsed.isVerifiedProduct }
          : {}),
        ...(parsed.verificationSummary
          ? { verificationSummary: sanitizeText(parsed.verificationSummary) }
          : {}),
        ...(parsed.usageInstructions
          ? { usageInstructions: sanitizeStringArray(parsed.usageInstructions) }
          : {}),
        ...(parsed.applicationGuidance
          ? { applicationGuidance: sanitizeText(parsed.applicationGuidance) }
          : {}),
        ...(parsed.limitations ? { limitations: sanitizeStringArray(parsed.limitations) } : {}),
        ...(parsed.isAntiperspirant !== undefined
          ? { isAntiperspirant: parsed.isAntiperspirant }
          : {}),
        ...(parsed.antiperspirantVerified !== undefined
          ? { antiperspirantVerified: parsed.antiperspirantVerified }
          : {}),
        ...(parsed.productType ? { productType: sanitizeText(parsed.productType) } : {}),
        ...(parsed.fragranceProfile
          ? { fragranceProfile: sanitizeText(parsed.fragranceProfile) }
          : {}),
        ...(parsed.features ? { features: sanitizeStringArray(parsed.features) } : {}),
        ...(parsed.verifiedIngredients
          ? { verifiedIngredients: sanitizeStringArray(parsed.verifiedIngredients) }
          : {}),
        ...(parsed.usageRequirements
          ? { usageRequirements: sanitizeStringArray(parsed.usageRequirements) }
          : {}),
        ...(parsed.imageUrl !== undefined
          ? { imageUrl: sanitizeOptionalText(parsed.imageUrl) }
          : {}),
        ...(parsed.isActive !== undefined ? { isActive: parsed.isActive } : {}),
      },
      include: {
        capabilities: { orderBy: { createdAt: 'asc' } },
        faqs: { orderBy: { sortOrder: 'asc' } },
      },
    });

    await logAdminActivity(req.user!.id, 'UPDATE_PRODUCT', 'Product', product.id, {
      name: product.name,
      isActive: product.isActive,
    });

    res.json({ product });
  } catch (err) {
    next(err);
  }
});

const capabilitySchema = z.object({
  concernTag: z.string().trim().min(2).max(60),
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(5).max(800),
  supportLevel: z.nativeEnum(CapabilitySupportLevel),
  isVerified: z.boolean(),
  sourceNote: z.string().trim().max(300).nullable().optional(),
});

router.post('/products/:id/capabilities', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const product = await prisma.product.findUnique({ where: { id: String(req.params.id) } });
    if (!product) throw new AppError('Product not found.', 404);

    const parsed = capabilitySchema.parse(req.body);
    const capability = await prisma.productCapability.create({
      data: {
        productId: product.id,
        concernTag: sanitizeText(parsed.concernTag),
        title: sanitizeText(parsed.title),
        description: sanitizeText(parsed.description),
        supportLevel: parsed.supportLevel,
        isVerified: parsed.isVerified,
        sourceNote: sanitizeOptionalText(parsed.sourceNote),
      },
    });

    res.status(201).json({ capability });
  } catch (err) {
    next(err);
  }
});

router.put('/capabilities/:capId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const existing = await prisma.productCapability.findUnique({
      where: { id: String(req.params.capId) },
    });
    if (!existing) throw new AppError('Capability not found.', 404);

    const parsed = capabilitySchema.partial().parse(req.body);
    const capability = await prisma.productCapability.update({
      where: { id: existing.id },
      data: {
        ...(parsed.concernTag ? { concernTag: sanitizeText(parsed.concernTag) } : {}),
        ...(parsed.title ? { title: sanitizeText(parsed.title) } : {}),
        ...(parsed.description ? { description: sanitizeText(parsed.description) } : {}),
        ...(parsed.supportLevel ? { supportLevel: parsed.supportLevel } : {}),
        ...(parsed.isVerified !== undefined ? { isVerified: parsed.isVerified } : {}),
        ...(parsed.sourceNote !== undefined
          ? { sourceNote: sanitizeOptionalText(parsed.sourceNote) }
          : {}),
      },
    });

    res.json({ capability });
  } catch (err) {
    next(err);
  }
});

router.delete('/capabilities/:capId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const existing = await prisma.productCapability.findUnique({
      where: { id: String(req.params.capId) },
    });
    if (!existing) throw new AppError('Capability not found.', 404);

    await prisma.productCapability.delete({ where: { id: existing.id } });
    res.json({ message: 'Capability deleted.' });
  } catch (err) {
    next(err);
  }
});

const faqSchema = z.object({
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(5).max(1500),
  isVerified: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(999).default(0),
});

router.post('/products/:id/faqs', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const product = await prisma.product.findUnique({ where: { id: String(req.params.id) } });
    if (!product) throw new AppError('Product not found.', 404);

    const parsed = faqSchema.parse(req.body);
    const faq = await prisma.productFaq.create({
      data: {
        productId: product.id,
        question: sanitizeText(parsed.question),
        answer: sanitizeText(parsed.answer),
        isVerified: parsed.isVerified,
        sortOrder: parsed.sortOrder,
      },
    });

    res.status(201).json({ faq });
  } catch (err) {
    next(err);
  }
});

router.put('/faqs/:faqId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const existing = await prisma.productFaq.findUnique({ where: { id: String(req.params.faqId) } });
    if (!existing) throw new AppError('FAQ not found.', 404);

    const parsed = faqSchema.partial().parse(req.body);
    const faq = await prisma.productFaq.update({
      where: { id: existing.id },
      data: {
        ...(parsed.question ? { question: sanitizeText(parsed.question) } : {}),
        ...(parsed.answer ? { answer: sanitizeText(parsed.answer) } : {}),
        ...(parsed.isVerified !== undefined ? { isVerified: parsed.isVerified } : {}),
        ...(parsed.sortOrder !== undefined ? { sortOrder: parsed.sortOrder } : {}),
      },
    });

    res.json({ faq });
  } catch (err) {
    next(err);
  }
});

router.delete('/faqs/:faqId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const existing = await prisma.productFaq.findUnique({ where: { id: String(req.params.faqId) } });
    if (!existing) throw new AppError('FAQ not found.', 404);

    await prisma.productFaq.delete({ where: { id: existing.id } });
    res.json({ message: 'FAQ deleted.' });
  } catch (err) {
    next(err);
  }
});

export default router;
