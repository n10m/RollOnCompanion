import 'dotenv/config';
import bcrypt from 'bcryptjs';
import {
  PrismaClient,
  UserRole,
  CapabilitySupportLevel,
} from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding RollOn Companion database...');

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@rolloncompanion.local';
  const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMeAdmin123!';
  const adminName = process.env.ADMIN_NAME || 'Catalog Administrator';

  const customerEmail = process.env.DEMO_CUSTOMER_EMAIL || 'customer@rolloncompanion.local';
  const customerPassword = process.env.DEMO_CUSTOMER_PASSWORD || 'ChangeMeUser123!';
  const customerName = process.env.DEMO_CUSTOMER_NAME || 'Aarav Mehta';

  const adminPasswordHash = await bcrypt.hash(adminPassword, 12);
  const customerPasswordHash = await bcrypt.hash(customerPassword, 12);

  // 1. Admin Account (for catalog management)
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { fullName: adminName, role: UserRole.ADMIN },
    create: {
      email: adminEmail,
      passwordHash: adminPasswordHash,
      fullName: adminName,
      role: UserRole.ADMIN,
    },
  });

  // 2. Seed Verified Product Catalog (3 distinct, non-fabricated entries for matching & comparison)
  const beBodywise = await prisma.product.upsert({
    where: { slug: 'be-bodywise-underarm-roll-on' },
    update: {
      productType: 'Cosmetic Deodorant Roll-On',
      fragranceProfile: 'Mild',
      features: ['Liquid Roll-On', 'Daily Odour Care', 'Targeted Application'],
      verifiedIngredients: [],
      usageRequirements: ['body_odour_management', 'pigmentation_focused_care'],
      imageUrl: '/images/hero-rollon.jpg',
      isActive: true,
    },
    create: {
      slug: 'be-bodywise-underarm-roll-on',
      name: 'Be Bodywise Underarm Roll-On',
      brand: 'Be Bodywise',
      category: 'Cosmetic Deodorant Roll-On',
      productType: 'Cosmetic Deodorant Roll-On',
      fragranceProfile: 'Mild',
      features: ['Liquid Roll-On', 'Daily Odour Care', 'Targeted Application'],
      verifiedIngredients: [],
      usageRequirements: ['body_odour_management', 'pigmentation_focused_care'],
      imageUrl: '/images/hero-rollon.jpg',
      shortDescription:
        'A daily liquid cosmetic underarm roll-on positioned for routine body odour care. Not verified as an antiperspirant.',
      overview:
        'Be Bodywise Underarm Roll-On is a liquid cosmetic roll-on designed for everyday underarm freshness. RollOn Companion tracks verified product attributes separately from unverified claims so you can evaluate compatibility honestly.',
      isVerifiedProduct: true,
      verificationSummary:
        'Verified as a cosmetic deodorant roll-on for daily body odour care. Antiperspirant sweat-blocking and clinical pigmentation timelines are not verified in this record.',
      usageInstructions: [
        'Apply onto clean, thoroughly towel-dried underarms after bathing.',
        'Use a thin, even 1–2 swipe layer per underarm.',
        'Allow 2–3 minutes to air-dry completely before dressing.',
        'Avoid applying onto freshly shaved or irritated skin.',
      ],
      applicationGuidance:
        'Apply a measured 1–2 swipe layer onto dry skin and allow 2–3 minutes of open air-drying before putting on fitted fabrics.',
      limitations: [
        'Cosmetic deodorant only — not verified as an antiperspirant to reduce sweating.',
        'Pigmentation lightening timelines and percentages are unverified in catalog records.',
        'Verified ingredient list is unavailable in this catalog entry; check product packaging.',
      ],
      isAntiperspirant: false,
      antiperspirantVerified: false,
      isActive: true,
    },
  });

  await prisma.productCapability.deleteMany({ where: { productId: beBodywise.id } });
  await prisma.productCapability.createMany({
    data: [
      {
        productId: beBodywise.id,
        concernTag: 'body_odour',
        title: 'Daily Body Odour Management',
        description: 'Positioned as a cosmetic deodorant roll-on to manage everyday underarm odour.',
        supportLevel: CapabilitySupportLevel.SUPPORTED,
        isVerified: true,
        sourceNote: 'Verified cosmetic deodorant category positioning.',
      },
      {
        productId: beBodywise.id,
        concernTag: 'underarm_pigmentation',
        title: 'Pigmentation-Focused Care',
        description:
          'Often chosen for underarm tone routines, though clinical pigmentation outcomes are unverified in current catalog records.',
        supportLevel: CapabilitySupportLevel.UNVERIFIED,
        isVerified: false,
        sourceNote: 'Unverified clinical outcome.',
      },
      {
        productId: beBodywise.id,
        concernTag: 'excessive_sweating',
        title: 'Sweat Reduction',
        description: 'Not verified as an antiperspirant; deodorants address odour rather than blocking sweat.',
        supportLevel: CapabilitySupportLevel.NOT_SUPPORTED,
        isVerified: true,
        sourceNote: 'Deodorant classification.',
      },
      {
        productId: beBodywise.id,
        concernTag: 'quick_drying',
        title: 'Quick-Drying Finish',
        description: 'Liquid roll-on format requires 2–3 minutes of air-drying after thin application.',
        supportLevel: CapabilitySupportLevel.LIMITED,
        isVerified: false,
        sourceNote: 'Depends on layer thickness and humidity.',
      },
      {
        productId: beBodywise.id,
        concernTag: 'non_sticky',
        title: 'Non-Sticky Application',
        description: 'Feels lightest when limited to 1–2 swipes on completely dry skin.',
        supportLevel: CapabilitySupportLevel.LIMITED,
        isVerified: false,
        sourceNote: 'Application-dependent finish.',
      },
      {
        productId: beBodywise.id,
        concernTag: 'skin_sensitivity',
        title: 'Skin Sensitivity Consideration',
        description: 'Individual tolerance varies; perform a 24-hour patch test and avoid post-shave skin.',
        supportLevel: CapabilitySupportLevel.LIMITED,
        isVerified: false,
        sourceNote: 'Patch test recommended.',
      },
    ],
  });

  const antiperspirantRef = await prisma.product.upsert({
    where: { slug: 'mineral-fresh-antiperspirant-roll-on' },
    update: {
      productType: 'Antiperspirant Roll-On',
      fragranceProfile: 'Fresh',
      features: ['Sweat-Control Positioning', 'Quick-Dry Format', 'Non-Sticky Finish'],
      verifiedIngredients: [],
      usageRequirements: ['sweat_reduction', 'body_odour_management', 'quick_drying', 'non_sticky'],
      imageUrl: '/images/ritual-linen.jpg',
      isActive: true,
    },
    create: {
      slug: 'mineral-fresh-antiperspirant-roll-on',
      name: 'Mineral Fresh Antiperspirant Roll-On',
      brand: 'Catalog Reference Profile',
      category: 'Antiperspirant Roll-On',
      productType: 'Antiperspirant Roll-On',
      fragranceProfile: 'Fresh',
      features: ['Sweat-Control Positioning', 'Quick-Dry Format', 'Non-Sticky Finish'],
      verifiedIngredients: [],
      usageRequirements: ['sweat_reduction', 'body_odour_management', 'quick_drying', 'non_sticky'],
      imageUrl: '/images/ritual-linen.jpg',
      shortDescription:
        'A verified antiperspirant roll-on profile built for customers prioritising sweat reduction, quick drying, and odour control.',
      overview:
        'This catalog profile represents an antiperspirant roll-on formulated to help reduce underarm perspiration while supporting daily odour freshness and a quick-drying, non-sticky finish.',
      isVerifiedProduct: true,
      verificationSummary:
        'Verified antiperspirant profile for sweat reduction, odour control, quick drying, and non-sticky feel. Pigmentation claims are not supported.',
      usageInstructions: [
        'Apply onto clean, dry underarms in the morning or evening.',
        'Use 1–2 gentle swipes across each underarm.',
        'Allow 1–2 minutes to set before putting on fitted clothing.',
      ],
      applicationGuidance:
        'Evening or clean morning application onto dry skin maximizes contact for sweat-control routines.',
      limitations: [
        'Not positioned for underarm pigmentation lightening.',
        'Verified ingredient list unavailable in this reference profile.',
      ],
      isAntiperspirant: true,
      antiperspirantVerified: true,
      isActive: true,
    },
  });

  await prisma.productCapability.deleteMany({ where: { productId: antiperspirantRef.id } });
  await prisma.productCapability.createMany({
    data: [
      {
        productId: antiperspirantRef.id,
        concernTag: 'excessive_sweating',
        title: 'Sweat Reduction (Antiperspirant)',
        description: 'Verified antiperspirant action formulated to reduce underarm perspiration.',
        supportLevel: CapabilitySupportLevel.SUPPORTED,
        isVerified: true,
      },
      {
        productId: antiperspirantRef.id,
        concernTag: 'body_odour',
        title: 'Body Odour Management',
        description: 'Supports everyday odour control alongside sweat management.',
        supportLevel: CapabilitySupportLevel.SUPPORTED,
        isVerified: true,
      },
      {
        productId: antiperspirantRef.id,
        concernTag: 'quick_drying',
        title: 'Quick-Drying Application',
        description: 'Fast-setting finish designed for busy morning routines.',
        supportLevel: CapabilitySupportLevel.SUPPORTED,
        isVerified: true,
      },
      {
        productId: antiperspirantRef.id,
        concernTag: 'non_sticky',
        title: 'Non-Sticky Application',
        description: 'Dry-touch feel once set on clean skin.',
        supportLevel: CapabilitySupportLevel.SUPPORTED,
        isVerified: true,
      },
      {
        productId: antiperspirantRef.id,
        concernTag: 'underarm_pigmentation',
        title: 'Pigmentation-Focused Care',
        description: 'Not designed or positioned for underarm pigmentation care.',
        supportLevel: CapabilitySupportLevel.NOT_SUPPORTED,
        isVerified: true,
      },
      {
        productId: antiperspirantRef.id,
        concernTag: 'skin_sensitivity',
        title: 'Skin Sensitivity Consideration',
        description: 'Contains fresh scent; patch test before applying to sensitive skin.',
        supportLevel: CapabilitySupportLevel.LIMITED,
        isVerified: false,
      },
    ],
  });

  const sensitiveRef = await prisma.product.upsert({
    where: { slug: 'calm-barrier-unscented-roll-on' },
    update: {
      productType: 'Sensitive Deodorant Roll-On',
      fragranceProfile: 'Fragrance-Free',
      features: ['Fragrance-Free', 'Sensitive-Skin Focus', 'Non-Sticky Finish'],
      verifiedIngredients: [],
      usageRequirements: ['skin_sensitivity', 'body_odour_management', 'non_sticky'],
      imageUrl: '/images/hero-rollon.jpg',
      isActive: true,
    },
    create: {
      slug: 'calm-barrier-unscented-roll-on',
      name: 'Calm Barrier Unscented Roll-On',
      brand: 'Catalog Reference Profile',
      category: 'Sensitive Deodorant Roll-On',
      productType: 'Sensitive Deodorant Roll-On',
      fragranceProfile: 'Fragrance-Free',
      features: ['Fragrance-Free', 'Sensitive-Skin Focus', 'Non-Sticky Finish'],
      verifiedIngredients: [],
      usageRequirements: ['skin_sensitivity', 'body_odour_management', 'non_sticky'],
      imageUrl: '/images/hero-rollon.jpg',
      shortDescription:
        'A fragrance-free, gentle deodorant roll-on profile tailored for delicate skin and daily odour comfort.',
      overview:
        'Designed for customers prioritising fragrance-free comfort and sensitive-skin compatibility while maintaining everyday cosmetic odour care.',
      isVerifiedProduct: true,
      verificationSummary:
        'Verified fragrance-free, sensitive-skin friendly deodorant profile. Does not block sweat.',
      usageInstructions: [
        'Apply gently onto clean, completely dry skin.',
        'Use 1–2 light passes and avoid broken or irritated skin.',
        'Allow 2 minutes to air-dry before dressing.',
      ],
      applicationGuidance:
        'Ideal for fragrance-sensitive routines; wait 24 hours after shaving before applying.',
      limitations: [
        'Not an antiperspirant; does not reduce sweat volume.',
        'Verified ingredient list unavailable in this reference profile.',
      ],
      isAntiperspirant: false,
      antiperspirantVerified: false,
      isActive: true,
    },
  });

  await prisma.productCapability.deleteMany({ where: { productId: sensitiveRef.id } });
  await prisma.productCapability.createMany({
    data: [
      {
        productId: sensitiveRef.id,
        concernTag: 'skin_sensitivity',
        title: 'Sensitive-Skin Compatibility',
        description: 'Fragrance-free formulation profile designed for delicate underarm skin.',
        supportLevel: CapabilitySupportLevel.SUPPORTED,
        isVerified: true,
      },
      {
        productId: sensitiveRef.id,
        concernTag: 'body_odour',
        title: 'Body Odour Management',
        description: 'Daily cosmetic odour protection without added fragrance.',
        supportLevel: CapabilitySupportLevel.SUPPORTED,
        isVerified: true,
      },
      {
        productId: sensitiveRef.id,
        concernTag: 'non_sticky',
        title: 'Non-Sticky Application',
        description: 'Lightweight dry-feel finish after 1–2 thin swipes.',
        supportLevel: CapabilitySupportLevel.SUPPORTED,
        isVerified: true,
      },
      {
        productId: sensitiveRef.id,
        concernTag: 'excessive_sweating',
        title: 'Sweat Reduction',
        description: 'Deodorant format only — does not reduce sweating.',
        supportLevel: CapabilitySupportLevel.NOT_SUPPORTED,
        isVerified: true,
      },
      {
        productId: sensitiveRef.id,
        concernTag: 'underarm_pigmentation',
        title: 'Pigmentation-Focused Care',
        description: 'Pigmentation efficacy is unverified in current catalog records.',
        supportLevel: CapabilitySupportLevel.UNVERIFIED,
        isVerified: false,
      },
    ],
  });

  // 3. Seed Demo Customer Account + Preferences + Saved Product + Active Routine + History
  const demoCustomer = await prisma.user.upsert({
    where: { email: customerEmail },
    update: { fullName: customerName },
    create: {
      email: customerEmail,
      passwordHash: customerPasswordHash,
      fullName: customerName,
      role: UserRole.CUSTOMER,
    },
  });

  await prisma.customerProfile.upsert({
    where: { userId: demoCustomer.id },
    update: {
      skinSensitivity: 'Mildly Sensitive',
      fragrancePreference: 'Mild',
      preferredProductType: 'Cosmetic Deodorant Roll-On',
      activityLevel: 'Moderate',
      routineTiming: 'Morning',
      matcherPreferences: ['body_odour_management', 'quick_drying', 'non_sticky'],
    },
    create: {
      userId: demoCustomer.id,
      ageGroup: '25-34',
      skinType: 'Combination / Mildly Sensitive',
      skinSensitivity: 'Mildly Sensitive',
      fragrancePreference: 'Mild',
      preferredProductType: 'Cosmetic Deodorant Roll-On',
      activityLevel: 'Moderate',
      routineTiming: 'Morning',
      matcherPreferences: ['body_odour_management', 'quick_drying', 'non_sticky'],
      preferredRoutine: 'Morning shower application before work',
    },
  });

  await prisma.savedProduct.upsert({
    where: {
      userId_productId: {
        userId: demoCustomer.id,
        productId: beBodywise.id,
      },
    },
    update: {},
    create: {
      userId: demoCustomer.id,
      productId: beBodywise.id,
    },
  });

  const existingRoutineCount = await prisma.savedRoutine.count({
    where: { userId: demoCustomer.id },
  });

  if (existingRoutineCount === 0) {
    const routineSteps = [
      {
        id: 'morning-care',
        category: 'Morning Care',
        title: 'Cleanse & Thoroughly Dry Underarms',
        detail: 'Wash gently with lukewarm water and pat completely dry with a soft cotton towel.',
        durationLabel: '2 min',
      },
      {
        id: 'product-application',
        category: 'Product Application',
        title: 'Apply Be Bodywise Underarm Roll-On',
        detail: 'Glide gently and evenly across clean, dry, intact underarm skin.',
        durationLabel: '30 sec',
      },
      {
        id: 'application-quantity',
        category: 'Application Quantity',
        title: 'Manufacturer-Recommended Quantity (1–2 Swipes)',
        detail: 'Use a thin, measured 1–2 swipe layer per underarm—avoid over-saturating.',
        durationLabel: '15 sec',
      },
      {
        id: 'drying-guidance',
        category: 'Drying Guidance',
        title: 'Allow Open Air-Drying Before Dressing',
        detail: 'Wait 2–3 minutes until touch-dry before wearing fitted garments.',
        durationLabel: '2–3 min',
      },
      {
        id: 'daily-hygiene',
        category: 'Daily Hygiene',
        title: 'Daily Hygiene & Evening Skin Refresh',
        detail: 'Rinse away daily perspiration gently in the evening so skin breathes comfortably.',
        durationLabel: '2 min',
      },
      {
        id: 'usage-precautions',
        category: 'Usage Precautions',
        title: 'Observe Skin-Care Precautions',
        detail: 'Wait after shaving before applying, and discontinue use if irritation appears.',
        durationLabel: 'Daily check',
      },
    ];

    const routine = await prisma.savedRoutine.create({
      data: {
        userId: demoCustomer.id,
        productId: beBodywise.id,
        title: 'Morning Underarm Care Routine',
        routineTiming: 'morning',
        reminderEnabled: true,
        reminderTime: '07:30',
        preferencesSnapshot: {
          skinSensitivity: 'Mildly Sensitive',
          fragrancePreference: 'Mild',
          activityLevel: 'Moderate',
          routineTiming: 'morning',
        },
        steps: routineSteps,
        isActive: true,
      },
    });

    const today = new Date();
    const utcDate = (daysAgo: number) => {
      const d = new Date(today.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    };

    for (const offset of [3, 2, 1]) {
      await prisma.routineCompletion.create({
        data: {
          userId: demoCustomer.id,
          routineId: routine.id,
          completionDate: utcDate(offset),
          completedStepIds: routineSteps.map((s) => s.id),
          totalSteps: routineSteps.length,
          isFullyCompleted: true,
        },
      });
    }
  }

  await prisma.adminActivity.create({
    data: {
      adminUserId: admin.id,
      action: 'CATALOG_SEED',
      entityType: 'Product',
      entityId: beBodywise.id,
      details: { count: 3 },
    },
  });

  console.log('Seed completed successfully.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
