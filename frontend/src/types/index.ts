export type UserRole = 'CUSTOMER' | 'ADMIN';

export interface CustomerProfile {
  id: string;
  userId: string;
  ageGroup: string | null;
  skinType: string | null;
  skinSensitivity: string | null;
  fragrancePreference: string | null;
  preferredProductType: string | null;
  activityLevel: string | null;
  routineTiming: string | null;
  matcherPreferences: string[];
  preferredRoutine: string | null;
  notes: string | null;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  createdAt?: string;
  profile?: CustomerProfile | null;
}

export interface ProductCapability {
  id: string;
  productId: string;
  concernTag: string;
  title: string;
  description: string;
  supportLevel: 'SUPPORTED' | 'LIMITED' | 'NOT_SUPPORTED' | 'UNVERIFIED';
  isVerified: boolean;
  sourceNote: string | null;
}

export interface ProductFaq {
  id: string;
  productId: string;
  question: string;
  answer: string;
  isVerified: boolean;
  sortOrder: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  shortDescription: string;
  overview: string;
  isVerifiedProduct: boolean;
  verificationSummary: string;
  usageInstructions: string[];
  applicationGuidance: string;
  limitations: string[];
  isAntiperspirant: boolean;
  antiperspirantVerified: boolean;
  productType: string;
  fragranceProfile: string;
  features: string[];
  verifiedIngredients: string[];
  usageRequirements: string[];
  imageUrl: string | null;
  isActive: boolean;
  capabilities: ProductCapability[];
  faqs: ProductFaq[];
}

export type MatchPreferenceKey =
  | 'pigmentation_focused_care'
  | 'body_odour_management'
  | 'sweat_reduction'
  | 'quick_drying'
  | 'non_sticky'
  | 'fragrance_preference'
  | 'skin_sensitivity';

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
  matchedRequirements: Array<{
    preference: MatchPreferenceKey;
    label: string;
    verified: boolean;
    reason: string;
  }>;
  unmetOrUnverified: Array<{
    preference: MatchPreferenceKey;
    label: string;
    status: 'NOT_MET' | 'LIMITED' | 'UNVERIFIED';
    reason: string;
  }>;
  usageInstructions: string[];
}

export interface ProductMatchResult {
  selectedPreferences: MatchPreferenceKey[];
  preferredFragrance: string;
  evaluatedCount: number;
  matches: ProductMatchCard[];
  transparencyNote: string;
}

export interface RoutineStepItem {
  id: string;
  category: string;
  title: string;
  detail: string;
  durationLabel: string;
}

export interface SavedRoutine {
  id: string;
  productId: string | null;
  product?: Product | null;
  title: string;
  routineTiming: string;
  preferencesSnapshot: Record<string, string>;
  steps: RoutineStepItem[];
  reminderEnabled: boolean;
  reminderTime: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RoutineCompletion {
  id: string;
  routineId: string;
  routine?: { id: string; title: string };
  completionDate: string;
  completedStepIds: string[];
  totalSteps: number;
  isFullyCompleted: boolean;
  notes: string | null;
}

export interface SavedProductItem {
  id: string;
  productId: string;
  product: Product;
  createdAt: string;
}

export interface KnowledgeArticle {
  id: string;
  slug: string;
  category: string;
  title: string;
  readTime: string;
  summary: string;
  keyTakeaways: string[];
  sections: Array<{ heading: string; body: string }>;
}

export interface DiscoveryFacets {
  productTypes: string[];
  fragranceProfiles: string[];
  features: string[];
  verifiedIngredients: string[];
  usageRequirements: string[];
}

export interface ProductComparisonMatrix {
  products: Array<{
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
  }>;
  deodorantVsAntiperspirant: Array<{
    dimension: string;
    deodorant: string;
    antiperspirant: string;
  }>;
}
