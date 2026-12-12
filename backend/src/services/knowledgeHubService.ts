export interface KnowledgeArticle {
  id: string;
  slug: string;
  category: string;
  title: string;
  readTime: string;
  summary: string;
  keyTakeaways: string[];
  sections: Array<{
    heading: string;
    body: string;
  }>;
}

export const KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'k-deodorants',
    slug: 'understanding-deodorants',
    category: 'Deodorants',
    title: 'Understanding Deodorants',
    readTime: '3 min read',
    summary:
      'How cosmetic deodorants support daily underarm freshness and odour management without blocking sweat.',
    keyTakeaways: [
      'Deodorants target body odour rather than reducing sweat volume.',
      'Best applied onto clean, completely dry underarm skin.',
      'Available in scented and fragrance-free options.',
    ],
    sections: [
      {
        heading: 'How Deodorants Work',
        body: 'Perspiration itself has little odour until it meets natural skin-surface bacteria. Cosmetic deodorants help keep underarms smelling fresh through odour-modulating and fragrance components.',
      },
      {
        heading: 'Choosing the Right Fit',
        body: 'If your goal is everyday freshness and gentle daily care rather than sweat blocking, a cosmetic deodorant roll-on fits naturally into your morning ritual.',
      },
    ],
  },
  {
    id: 'k-antiperspirants',
    slug: 'understanding-antiperspirants',
    category: 'Antiperspirants',
    title: 'Understanding Antiperspirants',
    readTime: '3 min read',
    summary:
      'Learn how antiperspirants differ from deodorants and when sweat-reduction properties matter.',
    keyTakeaways: [
      'Antiperspirants are formulated specifically to reduce sweating.',
      'Deodorants address odour; antiperspirants reduce perspiration.',
      'Only rely on antiperspirant performance when product documentation confirms it.',
    ],
    sections: [
      {
        heading: 'Deodorant vs. Antiperspirant',
        body: 'Knowing whether a product is a cosmetic deodorant or a verified antiperspirant ensures your product expectations align with what the formula is designed to deliver.',
      },
      {
        heading: 'Application Timing',
        body: 'Applying onto dry skin gives antiperspirant formulas optimal contact with clean skin prior to active perspiration.',
      },
    ],
  },
  {
    id: 'k-pigmentation',
    slug: 'pigmentation-focused-care',
    category: 'Pigmentation Care',
    title: 'Understanding Pigmentation-Focused Underarm Care',
    readTime: '4 min read',
    summary:
      'Set informed, realistic expectations for underarm tone care and gentle daily skin habits.',
    keyTakeaways: [
      'Cosmetic roll-ons cannot guarantee clinical pigmentation removal or fixed timelines.',
      'Minimizing friction and post-shave irritation helps protect underarm skin tone.',
      'Consult a qualified dermatologist for persistent hyperpigmentation.',
    ],
    sections: [
      {
        heading: 'Cosmetic Scope vs. Clinical Care',
        body: 'While many underarm products are positioned around tone-friendly care, RollOn Companion clearly distinguishes verified capabilities from unverified pigmentation promises.',
      },
      {
        heading: 'Gentle Tone-Supporting Habits',
        body: 'Avoid abrasive scrubbing, wear soft breathable fabrics to reduce friction, and wait before applying topical products onto freshly shaved skin.',
      },
    ],
  },
  {
    id: 'k-application',
    slug: 'product-application',
    category: 'Application Guide',
    title: 'Product Application Best Practices',
    readTime: '3 min read',
    summary:
      'Clean skin prep, measured 1–2 swipe coverage, and unhurried drying make every roll-on routine smoother.',
    keyTakeaways: [
      'Apply onto clean, thoroughly towel-dried underarms.',
      'Follow the manufacturer’s recommended quantity (typically 1–2 swipes).',
      'Wait 2–3 minutes for open air-drying before dressing.',
    ],
    sections: [
      {
        heading: 'Why Layering Less Works Better',
        body: 'A thin, even pass coats the skin cleanly and evaporates significantly faster than multiple heavy layers.',
      },
      {
        heading: 'Storage & Shelf Care',
        body: 'Keep the cap tightly closed and store upright in a cool, dry place away from direct heat or steam.',
      },
    ],
  },
  {
    id: 'k-skincare',
    slug: 'underarm-skincare-education',
    category: 'Skincare Education',
    title: 'General Underarm Skincare & Barrier Education',
    readTime: '3 min read',
    summary:
      'Respect the delicate underarm skin barrier with gentle cleansing, patch testing, and smart daily hygiene.',
    keyTakeaways: [
      'Use mild cleansers instead of harsh soaps.',
      'Patch-test new formulas for 24 hours on a small area first.',
      'Avoid applying onto broken or newly shaved skin.',
    ],
    sections: [
      {
        heading: 'Caring for Sensitive Skin Folds',
        body: 'Underarm skin is thin and prone to friction. Gentle cleansing in the evening removes residue and allows skin to rest overnight.',
      },
      {
        heading: 'Knowing When to Pause',
        body: 'If persistent redness or discomfort appears, discontinue use and seek guidance from a healthcare professional.',
      },
    ],
  },
];
