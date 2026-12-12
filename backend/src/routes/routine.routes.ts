import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { buildScopeWhere, resolveClientIdentity } from '../middleware/clientIdentity';
import { generatePersonalisedRoutine } from '../services/routineGeneratorService';
import { sanitizeOptionalText, sanitizeStringArray, sanitizeText } from '../utils/sanitize';
import { AppError } from '../middleware/errorHandler';

const router = Router();

const generateRoutineSchema = z.object({
  skinSensitivity: z.string().trim().min(2).max(60).default('Normal'),
  fragrancePreference: z.string().trim().min(2).max(60).default('Mild'),
  activityLevel: z.string().trim().min(2).max(40).default('Moderate'),
  routineTiming: z.enum(['morning', 'evening', 'both']).default('morning'),
  productId: z.string().trim().nullable().optional(),
  customTitle: z.string().trim().max(100).optional(),
  reminderEnabled: z.boolean().default(false),
  reminderTime: z.string().trim().max(10).nullable().optional(),
  saveAsActive: z.boolean().default(true),
});

const editRoutineSchema = z.object({
  title: z.string().trim().min(2).max(100).optional(),
  routineTiming: z.enum(['morning', 'evening', 'both']).optional(),
  reminderEnabled: z.boolean().optional(),
  reminderTime: z.string().trim().max(10).nullable().optional(),
  steps: z
    .array(
      z.object({
        id: z.string().trim().min(1),
        category: z.string().trim().min(1),
        title: z.string().trim().min(2).max(120),
        detail: z.string().trim().min(3).max(500),
        durationLabel: z.string().trim().min(1).max(30),
      })
    )
    .min(1)
    .optional(),
});

const completionSchema = z.object({
  completionDate: z.string().optional(),
  completedStepIds: z.array(z.string().trim().min(1).max(60)),
  notes: z.string().trim().max(400).nullable().optional(),
});

function toUtcDay(dateStr?: string): Date {
  const base = dateStr && !Number.isNaN(Date.parse(dateStr)) ? new Date(dateStr) : new Date();
  return new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate()));
}

router.use(resolveClientIdentity);

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const scope = buildScopeWhere(req);
    const routines = await prisma.savedRoutine.findMany({
      where: scope,
      include: { product: true },
      orderBy: [{ isActive: 'desc' }, { updatedAt: 'desc' }],
    });

    const activeRoutine = routines.find((r) => r.isActive) ?? routines[0] ?? null;

    const thirtyFiveDaysAgo = new Date();
    thirtyFiveDaysAgo.setUTCDate(thirtyFiveDaysAgo.getUTCDate() - 35);

    const completions = await prisma.routineCompletion.findMany({
      where: {
        ...scope,
        completionDate: { gte: thirtyFiveDaysAgo },
      },
      include: {
        routine: { select: { id: true, title: true } },
      },
      orderBy: { completionDate: 'desc' },
    });

    const todayUtc = toUtcDay();
    const todayCompletion = activeRoutine
      ? completions.find(
          (c) =>
            c.routineId === activeRoutine.id &&
            c.completionDate.getTime() === todayUtc.getTime()
        ) ?? null
      : null;

    const completedDatesSet = new Set(
      completions
        .filter((c) => c.isFullyCompleted)
        .map((c) => c.completionDate.toISOString().slice(0, 10))
    );

    let streakDays = 0;
    const cursor = new Date(todayUtc);
    if (!completedDatesSet.has(cursor.toISOString().slice(0, 10))) {
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    }
    while (completedDatesSet.has(cursor.toISOString().slice(0, 10))) {
      streakDays += 1;
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    }

    res.json({
      routines,
      activeRoutine,
      todayCompletion,
      completions,
      stats: {
        totalCompletedDays: completedDatesSet.size,
        streakDays,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/generate', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = generateRoutineSchema.parse(req.body);

    const product = parsed.productId
      ? await prisma.product.findFirst({ where: { id: parsed.productId, isActive: true } })
      : await prisma.product.findFirst({
          where: { isActive: true },
          orderBy: { createdAt: 'asc' },
        });

    const generated = generatePersonalisedRoutine(
      {
        skinSensitivity: sanitizeText(parsed.skinSensitivity),
        fragrancePreference: sanitizeText(parsed.fragrancePreference),
        activityLevel: sanitizeText(parsed.activityLevel),
        routineTiming: parsed.routineTiming,
      },
      product
    );

    const scope = buildScopeWhere(req);
    const title = parsed.customTitle?.trim()
      ? sanitizeText(parsed.customTitle)
      : generated.title;

    const saved = await prisma.$transaction(async (tx) => {
      if (parsed.saveAsActive) {
        await tx.savedRoutine.updateMany({
          where: scope,
          data: { isActive: false },
        });
      }

      return tx.savedRoutine.create({
        data: {
          userId: req.clientScope?.userId ?? null,
          sessionToken: req.clientScope?.sessionToken ?? null,
          productId: product?.id ?? null,
          title,
          routineTiming: parsed.routineTiming,
          reminderEnabled: parsed.reminderEnabled,
          reminderTime: sanitizeOptionalText(parsed.reminderTime),
          preferencesSnapshot: {
            skinSensitivity: parsed.skinSensitivity,
            fragrancePreference: parsed.fragrancePreference,
            activityLevel: parsed.activityLevel,
            routineTiming: parsed.routineTiming,
          },
          steps: generated.steps as object,
          isActive: parsed.saveAsActive,
        },
        include: { product: true },
      });
    });

    res.status(201).json({
      routine: saved,
      summaryTips: generated.summaryTips,
    });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const scope = buildScopeWhere(req);
    const existing = await prisma.savedRoutine.findFirst({
      where: { id: String(req.params.id), ...scope },
    });
    if (!existing) throw new AppError('Saved routine not found.', 404);

    const parsed = editRoutineSchema.parse(req.body);

    const updated = await prisma.savedRoutine.update({
      where: { id: existing.id },
      data: {
        ...(parsed.title ? { title: sanitizeText(parsed.title) } : {}),
        ...(parsed.routineTiming ? { routineTiming: parsed.routineTiming } : {}),
        ...(parsed.reminderEnabled !== undefined
          ? { reminderEnabled: parsed.reminderEnabled }
          : {}),
        ...(parsed.reminderTime !== undefined
          ? { reminderTime: sanitizeOptionalText(parsed.reminderTime) }
          : {}),
        ...(parsed.steps ? { steps: parsed.steps as object } : {}),
      },
      include: { product: true },
    });

    res.json({ routine: updated });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/activate', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const scope = buildScopeWhere(req);
    const existing = await prisma.savedRoutine.findFirst({
      where: { id: String(req.params.id), ...scope },
    });
    if (!existing) throw new AppError('Saved routine not found.', 404);

    const updated = await prisma.$transaction(async (tx) => {
      await tx.savedRoutine.updateMany({
        where: scope,
        data: { isActive: false },
      });
      return tx.savedRoutine.update({
        where: { id: existing.id },
        data: { isActive: true },
        include: { product: true },
      });
    });

    res.json({ routine: updated });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const scope = buildScopeWhere(req);
    const existing = await prisma.savedRoutine.findFirst({
      where: { id: String(req.params.id), ...scope },
    });
    if (!existing) throw new AppError('Saved routine not found.', 404);

    await prisma.savedRoutine.delete({ where: { id: existing.id } });
    res.json({ message: 'Routine deleted.' });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/complete', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const scope = buildScopeWhere(req);
    const routine = await prisma.savedRoutine.findFirst({
      where: { id: String(req.params.id), ...scope },
    });
    if (!routine) throw new AppError('Saved routine not found.', 404);

    const parsed = completionSchema.parse(req.body);
    const day = toUtcDay(parsed.completionDate);
    const stepsArray = Array.isArray(routine.steps) ? routine.steps : [];
    const totalSteps = stepsArray.length || 6;
    const completedStepIds = sanitizeStringArray(parsed.completedStepIds);
    const isFullyCompleted = completedStepIds.length >= totalSteps;

    const existing = await prisma.routineCompletion.findFirst({
      where: {
        ...scope,
        routineId: routine.id,
        completionDate: day,
      },
    });

    const completion = existing
      ? await prisma.routineCompletion.update({
          where: { id: existing.id },
          data: {
            completedStepIds,
            totalSteps,
            isFullyCompleted,
            notes: sanitizeOptionalText(parsed.notes),
          },
        })
      : await prisma.routineCompletion.create({
          data: {
            userId: req.clientScope?.userId ?? null,
            sessionToken: req.clientScope?.sessionToken ?? null,
            routineId: routine.id,
            completionDate: day,
            completedStepIds,
            totalSteps,
            isFullyCompleted,
            notes: sanitizeOptionalText(parsed.notes),
          },
        });

    res.json({ completion });
  } catch (err) {
    next(err);
  }
});

export default router;
