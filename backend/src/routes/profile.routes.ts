import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { UserRole } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { authenticate, requireRole } from '../middleware/auth';
import { sanitizeOptionalText, sanitizeText } from '../utils/sanitize';

const router = Router();

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(80).optional(),
  ageGroup: z.string().trim().max(40).nullable().optional(),
  skinType: z.string().trim().max(80).nullable().optional(),
  skinSensitivity: z.string().trim().max(60).nullable().optional(),
  fragrancePreference: z.string().trim().max(60).nullable().optional(),
  preferredProductType: z.string().trim().max(80).nullable().optional(),
  activityLevel: z.string().trim().max(40).nullable().optional(),
  routineTiming: z.string().trim().max(40).nullable().optional(),
  preferredRoutine: z.string().trim().max(160).nullable().optional(),
  notes: z.string().trim().max(500).nullable().optional(),
});

router.use(authenticate, requireRole(UserRole.CUSTOMER, UserRole.ADMIN));

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        createdAt: true,
        profile: true,
      },
    });

    res.json({ user });
  } catch (err) {
    next(err);
  }
});

router.put('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = updateProfileSchema.parse(req.body);

    const updated = await prisma.$transaction(async (tx) => {
      if (data.fullName) {
        await tx.user.update({
          where: { id: req.user!.id },
          data: { fullName: sanitizeText(data.fullName) },
        });
      }

      const profileFields = {
        ageGroup: sanitizeOptionalText(data.ageGroup),
        skinType: sanitizeOptionalText(data.skinType),
        skinSensitivity: sanitizeOptionalText(data.skinSensitivity),
        fragrancePreference: sanitizeOptionalText(data.fragrancePreference),
        preferredProductType: sanitizeOptionalText(data.preferredProductType),
        activityLevel: sanitizeOptionalText(data.activityLevel),
        routineTiming: sanitizeOptionalText(data.routineTiming),
        preferredRoutine: sanitizeOptionalText(data.preferredRoutine),
        notes: sanitizeOptionalText(data.notes),
      };

      const profile = await tx.customerProfile.upsert({
        where: { userId: req.user!.id },
        update: profileFields,
        create: {
          userId: req.user!.id,
          ...profileFields,
        },
      });

      const user = await tx.user.findUnique({
        where: { id: req.user!.id },
        select: { id: true, email: true, fullName: true, role: true, createdAt: true },
      });

      return { user, profile };
    });

    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default router;
