import { Product } from '@prisma/client';

export interface RoutinePreferencesInput {
  skinSensitivity: string;
  fragrancePreference: string;
  activityLevel: string;
  routineTiming: string;
}

export interface RoutineStepItem {
  id: string;
  category:
    | 'Morning Care'
    | 'Product Application'
    | 'Application Quantity'
    | 'Drying Guidance'
    | 'Daily Hygiene'
    | 'Usage Precautions';
  title: string;
  detail: string;
  durationLabel: string;
}

export function generatePersonalisedRoutine(
  prefs: RoutinePreferencesInput,
  product?: Product | null
): {
  title: string;
  steps: RoutineStepItem[];
  summaryTips: string[];
} {
  const productName = product?.name || 'your underarm roll-on';
  const timingLabel =
    prefs.routineTiming === 'evening'
      ? 'Evening Reset'
      : prefs.routineTiming === 'both'
        ? 'Morning & Evening'
        : 'Morning';

  const isSensitive =
    prefs.skinSensitivity.toLowerCase().includes('sensitive') ||
    prefs.skinSensitivity.toLowerCase().includes('delicate');
  const isActiveDay = prefs.activityLevel.toLowerCase() === 'active';

  const steps: RoutineStepItem[] = [
    {
      id: 'morning-care',
      category: 'Morning Care',
      title: 'Cleanse & Thoroughly Dry Underarms',
      detail: isSensitive
        ? 'Wash gently with lukewarm water and a mild cleanser, then pat completely dry with a soft cotton towel before applying product.'
        : 'Cleanse underarms in your morning shower and pat completely dry so no residual moisture remains on the skin.',
      durationLabel: '2 min',
    },
    {
      id: 'product-application',
      category: 'Product Application',
      title: `Apply ${productName}`,
      detail:
        product?.usageInstructions?.[0] ||
        `Glide ${productName} gently and evenly across clean, intact underarm skin.`,
      durationLabel: '30 sec',
    },
    {
      id: 'application-quantity',
      category: 'Application Quantity',
      title: 'Manufacturer-Recommended Quantity (1–2 Swipes)',
      detail:
        'Follow manufacturer guidance with a thin, measured 1–2 swipe layer per underarm—avoid over-saturating the skin fold.',
      durationLabel: '15 sec',
    },
    {
      id: 'drying-guidance',
      category: 'Drying Guidance',
      title: 'Allow Open Air-Drying Before Dressing',
      detail: isActiveDay
        ? 'Wait 2–3 minutes in a ventilated space until touch-dry before putting on breathable or athletic garments.'
        : 'Wait 2–3 minutes until skin feels completely dry to the touch before pulling on fitted or delicate shirts.',
      durationLabel: '2–3 min',
    },
    {
      id: 'daily-hygiene',
      category: 'Daily Hygiene',
      title: 'Daily Hygiene & Evening Skin Refresh',
      detail:
        'Wash away daily perspiration gently in the evening and rotate freshly laundered breathable tops to keep skin comfortable.',
      durationLabel: '2 min',
    },
    {
      id: 'usage-precautions',
      category: 'Usage Precautions',
      title: 'Observe Skin-Care Precautions',
      detail: isSensitive
        ? 'Perform a 24-hour patch test before starting any new product, avoid applying immediately after shaving, and stop use if irritation occurs.'
        : 'Apply only onto intact skin—wait after shaving or waxing, store upright in a cool dry place, and discontinue if persistent redness appears.',
      durationLabel: 'Daily check',
    },
  ];

  const summaryTips: string[] = [
    `Tailored for ${prefs.routineTiming} routine · ${prefs.skinSensitivity} skin · ${prefs.activityLevel} activity.`,
    product?.antiperspirantVerified
      ? `${productName} is verified as an antiperspirant for sweat-management support.`
      : `${productName} is positioned for cosmetic odour care rather than sweat-gland blocking.`,
  ];

  return {
    title: `${timingLabel} Underarm Care Routine`,
    steps,
    summaryTips,
  };
}
