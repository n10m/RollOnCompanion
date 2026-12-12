import { Product, ProductCapability } from '@prisma/client';

export interface ProductComparisonItem {
  id: string;
  slug: string;
  name: string;
  brand: string;
  productType: string;
  fragranceProfile: string;
  imageUrl: string | null;
  isVerifiedProduct: boolean;
  isAntiperspirant: boolean;
  antiperspirantVerified: boolean;
  verificationSummary: string;
  verifiedIngredients: string[];
  ingredientsStatus: string;
  features: string[];
  usageInstructions: string[];
  capabilities: Array<{
    concernTag: string;
    title: string;
    supportLevel: string;
    isVerified: boolean;
    description: string;
  }>;
}

export interface ProductComparisonMatrix {
  products: ProductComparisonItem[];
  deodorantVsAntiperspirant: Array<{
    dimension: string;
    deodorant: string;
    antiperspirant: string;
  }>;
}

export function buildProductComparisonMatrix(
  products: Array<Product & { capabilities: ProductCapability[] }>
): ProductComparisonMatrix {
  return {
    products: products.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      brand: p.brand,
      productType: p.productType,
      fragranceProfile: p.fragranceProfile,
      imageUrl: p.imageUrl,
      isVerifiedProduct: p.isVerifiedProduct,
      isAntiperspirant: p.isAntiperspirant,
      antiperspirantVerified: p.antiperspirantVerified,
      verificationSummary: p.verificationSummary,
      verifiedIngredients: p.verifiedIngredients,
      ingredientsStatus:
        p.verifiedIngredients.length > 0
          ? p.verifiedIngredients.join(', ')
          : 'Unavailable in verified catalog',
      features: p.features,
      usageInstructions: p.usageInstructions,
      capabilities: p.capabilities.map((c) => ({
        concernTag: c.concernTag,
        title: c.title,
        supportLevel: c.supportLevel,
        isVerified: c.isVerified,
        description: c.description,
      })),
    })),
    deodorantVsAntiperspirant: [
      {
        dimension: 'Primary Role',
        deodorant: 'Manages body odour through surface freshness and fragrance.',
        antiperspirant: 'Formulated specifically to reduce underarm sweating.',
      },
      {
        dimension: 'Sweat Control',
        deodorant: 'Does not block sweat glands or significantly reduce wetness.',
        antiperspirant: 'Temporarily reduces perspiration flow when verified as an antiperspirant.',
      },
      {
        dimension: 'Ideal Customer Need',
        deodorant: 'Everyday odour freshness with light-to-moderate perspiration.',
        antiperspirant: 'Targeted sweat reduction alongside odour control.',
      },
    ],
  };
}
