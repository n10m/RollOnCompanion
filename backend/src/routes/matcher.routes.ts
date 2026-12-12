import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { buildScopeWhere, resolveClientIdentity } from '../middleware/clientIdentity';
import {
  MATCH_PREFERENCE_METADATA,
  MatchPreferenceKey,
  matchProductsToPreferences,
} from '../services/productMatchingEngine';

const router = Router();
const VALID_PREFS = Object.keys(
  MATCH_PREFERENCE_METADATA
) as [MatchPreferenceKey, ...MatchPreferenceKey[]];

const matchSchema = z.object({
  preferences: z
    .array(z.enum(VALID_PREFS))
    .min(1, 'Please select at least one preference to find your match.'),
  preferredFragrance: z.string().trim().max(40).default('Any'),
});

router.use(resolveClientIdentity);

router.get('/preferences', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const scope = buildScopeWhere(req);
    let savedPreferences: string[] = ['body_odour_management', 'quick_drying', 'non_sticky'];
    let preferredFragrance = 'Any';

    if (req.clientScope?.userId) {
      const profile = await prisma.customerProfile.findUnique({
        where: { userId: req.clientScope.userId },
      });
      if (profile?.matcherPreferences?.length) {
        savedPreferences = profile.matcherPreferences;
      }
      if (profile?.fragrancePreference) {
        preferredFragrance = profile.fragrancePreference;
      }
    } else {
      const lastCheck = await prisma.suitabilityCheck.findFirst({
        where: scope,
        orderBy: { createdAt: 'desc' },
      });
      if (lastCheck?.selectedRequirements?.length) {
        savedPreferences = lastCheck.selectedRequirements;
      }
    }

    res.json({
      preferences: savedPreferences,
      preferredFragrance,
      options: Object.entries(MATCH_PREFERENCE_METADATA).map(([key, meta]) => ({
        key,
        ...meta,
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/evaluate', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = matchSchema.parse(req.body);

    const activeProducts = await prisma.product.findMany({
      where: { isActive: true },
      include: { capabilities: true },
      orderBy: { createdAt: 'asc' },
    });

    const result = matchProductsToPreferences(
      parsed.preferences,
      activeProducts,
      parsed.preferredFragrance
    );

    if (req.clientScope?.userId) {
      await prisma.customerProfile.upsert({
        where: { userId: req.clientScope.userId },
        update: {
          matcherPreferences: parsed.preferences,
          fragrancePreference:
            parsed.preferredFragrance !== 'Any' ? parsed.preferredFragrance : undefined,
        },
        create: {
          userId: req.clientScope.userId,
          matcherPreferences: parsed.preferences,
          fragrancePreference:
            parsed.preferredFragrance !== 'Any' ? parsed.preferredFragrance : null,
        },
      });
    }

    await prisma.suitabilityCheck.create({
      data: {
        userId: req.clientScope?.userId ?? null,
        sessionToken: req.clientScope?.sessionToken ?? null,
        productId: result.matches[0]?.productId ?? null,
        selectedRequirements: parsed.preferences,
        resultPayload: result as object,
      },
    });

    res.json({ result });
  } catch (err) {
    next(err);
  }
});

export default router;
