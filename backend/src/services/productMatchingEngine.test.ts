import { describe, it, expect } from 'vitest';
import { CapabilitySupportLevel, Product, ProductCapability } from '@prisma/client';
import { matchProductsToPreferences } from './productMatchingEngine';

const sampleDeo: Product & { capabilities: ProductCapability[] } = {
  id: 'p1',
  slug: 'be-bodywise',
  name: 'Be Bodywise Underarm Roll-On',
  brand: 'Be Bodywise',
  category: 'Cosmetic Deodorant Roll-On',
  productType: 'Cosmetic Deodorant Roll-On',
  fragranceProfile: 'Mild',
  features: ['Liquid Roll-On'],
  verifiedIngredients: [],
  usageRequirements: ['body_odour_management'],
  imageUrl: null,
  shortDescription: 'Cosmetic roll-on',
  overview: 'Overview',
  isVerifiedProduct: true,
  verificationSummary: 'Verified deodorant positioning',
  usageInstructions: ['Apply 1-2 swipes'],
  applicationGuidance: 'Dry 2-3 mins',
  limitations: ['Not an antiperspirant'],
  isAntiperspirant: false,
  antiperspirantVerified: false,
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
  capabilities: [
    {
      id: 'c1',
      productId: 'p1',
      concernTag: 'body_odour',
      title: 'Odour Care',
      description: 'Supports daily body odour control.',
      supportLevel: CapabilitySupportLevel.SUPPORTED,
      isVerified: true,
      sourceNote: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 'c2',
      productId: 'p1',
      concernTag: 'underarm_pigmentation',
      title: 'Pigmentation Care',
      description: 'Clinical outcome unverified.',
      supportLevel: CapabilitySupportLevel.UNVERIFIED,
      isVerified: false,
      sourceNote: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ],
};

const sampleAntiperspirant: Product & { capabilities: ProductCapability[] } = {
  ...sampleDeo,
  id: 'p2',
  slug: 'antiperspirant-ref',
  name: 'Mineral Fresh Antiperspirant Roll-On',
  productType: 'Antiperspirant Roll-On',
  fragranceProfile: 'Fresh',
  isAntiperspirant: true,
  antiperspirantVerified: true,
  capabilities: [
    ...sampleDeo.capabilities.slice(0, 1),
    {
      id: 'c3',
      productId: 'p2',
      concernTag: 'quick_drying',
      title: 'Quick-Drying',
      description: 'Fast-setting finish.',
      supportLevel: CapabilitySupportLevel.SUPPORTED,
      isVerified: true,
      sourceNote: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ],
};

describe('Smart Product Matching Engine', () => {
  it('ranks antiperspirant higher when sweat reduction and quick drying are requested', () => {
    const res = matchProductsToPreferences(
      ['body_odour_management', 'sweat_reduction', 'quick_drying'],
      [sampleDeo, sampleAntiperspirant]
    );

    expect(res.matches).toHaveLength(2);
    expect(res.matches[0].productId).toBe('p2');
    expect(res.matches[0].suitabilityScore).toBe(100);
    expect(res.matches[1].suitabilityScore).toBeLessThan(100);
    expect(res.matches[1].unmetOrUnverified.some((u) => u.preference === 'sweat_reduction')).toBe(
      true
    );
  });

  it('clearly flags unverified capabilities and missing ingredients without fabrication', () => {
    const res = matchProductsToPreferences(
      ['pigmentation_focused_care'],
      [sampleDeo]
    );

    expect(res.matches[0].unmetOrUnverified[0].status).toBe('UNVERIFIED');
    expect(res.matches[0].ingredientsStatusLabel).toContain('unavailable');
  });
});
