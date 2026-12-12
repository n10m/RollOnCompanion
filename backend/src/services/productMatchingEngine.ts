import { CapabilitySupportLevel, Product, ProductCapability } from '@prisma/client';

export type MatchPreferenceKey =
  | 'pigmentation_focused_care'
  | 'body_odour_management'
  | 'sweat_reduction'
  | 'quick_drying'
  | 'non_sticky'
  | 'fragrance_preference'
  | 'skin_sensitivity';

export const MATCH_PREFERENCE_METADATA: Record<
  MatchPreferenceKey,
  { label: string; description: string; concernTag: string }
> = {
  pigmentation_focused_care: {
    label: 'Pigmentation-focused care',
    description: 'Cosmetic care targeting uneven underarm tone expectations.',
    concernTag: 'underarm_pigmentation',
  },
  body_odour_management: {
    label: 'Body odour management',
    description: 'Daily odour freshness and cosmetic odour control.',
    concernTag: 'body_odour',
  },
  sweat_reduction: {
    label: 'Sweat reduction',
    description: 'Verified antiperspirant action to help reduce perspiration.',
    concernTag: 'excessive_sweating',
  },
  quick_drying: {
    label: 'Quick-drying products',
    description: 'Fast-setting finish without prolonged damp wait times.',
    concernTag: 'quick_drying',
  },
  non_sticky: {
    label: 'Non-sticky application',
    description: 'Weightless, dry-touch feel after application.',
    concernTag: 'non_sticky',
  },
  fragrance_preference: {
    label: 'Fragrance preference',
    description: 'Matches your desired scent intensity or fragrance-free choice.',
    concernTag: 'mild_fragrance',
  },
  skin_sensitivity: {
    label: 'Skin sensitivity considerations',
    description: 'Formulated and verified with gentle tolerance in mind.',
    concernTag: 'skin_sensitivity',
  },
};

export type ProductWithCapabilities = Product & {
  capabilities: ProductCapability[];
};

export interface MatchedRequirementDetail {
  preference: MatchPreferenceKey;
  label: string;
  verified: boolean;
  reason: string;
}

export interface UnmetRequirementDetail {
  preference: MatchPreferenceKey;
  label: string;
  status: 'NOT_MET' | 'LIMITED' | 'UNVERIFIED';
  reason: string;
}

export interface ProductMatchCard {
  productId: string;
  slug: string;
  name: string;
  brand: string;
  productType: string;
  fragranceProfile: string;
  imageUrl: string | null;
  shortDescription: string;
  isVerifiedProduct: boolean;
  isAntiperspirant: boolean;
  antiperspirantVerified: boolean;
  verifiedIngredients: string[];
  ingredientsStatusLabel: string;
  suitabilityScore: number;
  matchTier: 'Strong Match' | 'Partial Match' | 'Low Match';
  matchedRequirements: MatchedRequirementDetail[];
  unmetOrUnverified: UnmetRequirementDetail[];
  usageInstructions: string[];
}

export interface ProductMatchResult {
  selectedPreferences: MatchPreferenceKey[];
  preferredFragrance: string;
  evaluatedCount: number;
  matches: ProductMatchCard[];
  transparencyNote: string;
}

export function matchProductsToPreferences(
  selectedPreferences: MatchPreferenceKey[],
  activeProducts: ProductWithCapabilities[],
  preferredFragrance = 'Any'
): ProductMatchResult {
  const matches: ProductMatchCard[] = activeProducts.map((product) => {
    const capByTag = new Map<string, ProductCapability>();
    for (const c of product.capabilities) {
      capByTag.set(c.concernTag, c);
    }

    const matchedRequirements: MatchedRequirementDetail[] = [];
    const unmetOrUnverified: UnmetRequirementDetail[] = [];
    let totalPoints = 0;

    for (const pref of selectedPreferences) {
      const meta = MATCH_PREFERENCE_METADATA[pref];
      const cap =
        capByTag.get(meta.concernTag) ??
        (pref === 'non_sticky' ? capByTag.get('quick_drying') : undefined);

      // 1. Sweat reduction strictly checks verified antiperspirant status
      if (pref === 'sweat_reduction') {
        if (product.isAntiperspirant && product.antiperspirantVerified) {
          totalPoints += 100;
          matchedRequirements.push({
            preference: pref,
            label: meta.label,
            verified: true,
            reason: `${product.name} is verified as an antiperspirant designed to help reduce perspiration.`,
          });
        } else {
          unmetOrUnverified.push({
            preference: pref,
            label: meta.label,
            status: 'NOT_MET',
            reason: `${product.name} is not verified as an antiperspirant; deodorants manage odour rather than blocking sweat.`,
          });
        }
        continue;
      }

      // 2. Fragrance preference compares against product's fragranceProfile
      if (pref === 'fragrance_preference') {
        const normalizedChoice = preferredFragrance.trim().toLowerCase();
        const normalizedProdFrag = product.fragranceProfile.toLowerCase();

        if (
          normalizedChoice === 'any' ||
          normalizedChoice === '' ||
          normalizedProdFrag === normalizedChoice
        ) {
          totalPoints += 100;
          matchedRequirements.push({
            preference: pref,
            label: meta.label,
            verified: true,
            reason: `Matches your fragrance preference (${product.fragranceProfile}).`,
          });
        } else {
          totalPoints += 10;
          unmetOrUnverified.push({
            preference: pref,
            label: meta.label,
            status: 'NOT_MET',
            reason: `Product fragrance profile is "${product.fragranceProfile}", whereas you selected "${preferredFragrance}".`,
          });
        }
        continue;
      }

      // 3. Evaluate against verified DB capabilities
      if (cap && cap.isVerified && cap.supportLevel === CapabilitySupportLevel.SUPPORTED) {
        totalPoints += 100;
        matchedRequirements.push({
          preference: pref,
          label: meta.label,
          verified: true,
          reason: cap.description,
        });
      } else if (cap && cap.supportLevel === CapabilitySupportLevel.SUPPORTED) {
        totalPoints += 75;
        matchedRequirements.push({
          preference: pref,
          label: meta.label,
          verified: false,
          reason: cap.description,
        });
      } else if (cap && cap.supportLevel === CapabilitySupportLevel.LIMITED) {
        totalPoints += 40;
        unmetOrUnverified.push({
          preference: pref,
          label: meta.label,
          status: 'LIMITED',
          reason: cap.description,
        });
      } else if (cap && cap.supportLevel === CapabilitySupportLevel.NOT_SUPPORTED) {
        unmetOrUnverified.push({
          preference: pref,
          label: meta.label,
          status: 'NOT_MET',
          reason: cap.description,
        });
      } else {
        totalPoints += 20;
        unmetOrUnverified.push({
          preference: pref,
          label: meta.label,
          status: 'UNVERIFIED',
          reason:
            cap?.description ||
            `Verified product data for "${meta.label}" is currently unavailable for this item.`,
        });
      }
    }

    const suitabilityScore =
      selectedPreferences.length > 0
        ? Math.round(totalPoints / selectedPreferences.length)
        : 0;

    const matchTier: ProductMatchCard['matchTier'] =
      suitabilityScore >= 75
        ? 'Strong Match'
        : suitabilityScore >= 45
          ? 'Partial Match'
          : 'Low Match';

    return {
      productId: product.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      productType: product.productType,
      fragranceProfile: product.fragranceProfile,
      imageUrl: product.imageUrl,
      shortDescription: product.shortDescription,
      isVerifiedProduct: product.isVerifiedProduct,
      isAntiperspirant: product.isAntiperspirant,
      antiperspirantVerified: product.antiperspirantVerified,
      verifiedIngredients: product.verifiedIngredients,
      ingredientsStatusLabel:
        product.verifiedIngredients.length > 0
          ? `${product.verifiedIngredients.length} verified ingredient(s)`
          : 'Verified ingredient list unavailable in current catalog',
      suitabilityScore,
      matchTier,
      matchedRequirements,
      unmetOrUnverified,
      usageInstructions: product.usageInstructions,
    };
  });

  matches.sort((a, b) => b.suitabilityScore - a.suitabilityScore);

  return {
    selectedPreferences,
    preferredFragrance,
    evaluatedCount: matches.length,
    matches,
    transparencyNote:
      'Suitability scores are calculated strictly from verified product attributes in our database. Missing or unverified claims are clearly flagged and never fabricated.',
  };
}
