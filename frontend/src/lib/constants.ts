export const CONCERN_OPTIONS = [
  {
    value: 'underarm_pigmentation',
    label: 'Underarm pigmentation',
    description: 'Uneven tone or dark marks in the underarm area.',
  },
  {
    value: 'body_odour',
    label: 'Body odour',
    description: 'Managing everyday underarm odour and freshness.',
  },
  {
    value: 'excessive_sweating',
    label: 'Excessive sweating',
    description: 'High perspiration levels during daily routines.',
  },
  {
    value: 'skin_sensitivity',
    label: 'Skin sensitivity',
    description: 'Prone to stinging, redness, or post-shave irritation.',
  },
  {
    value: 'general_care',
    label: 'General underarm care',
    description: 'Balanced, comfortable daily cosmetic hygiene.',
  },
] as const;

export const EXPECTATION_OPTIONS = [
  { value: 'quick_drying', label: 'Quick drying' },
  { value: 'non_sticky', label: 'Non-sticky application' },
  { value: 'mild_fragrance', label: 'Mild fragrance' },
  { value: 'clothing_stain_avoidance', label: 'Clothing-stain avoidance' },
  { value: 'odour_protection', label: 'Odour protection' },
  { value: 'pigmentation_focused_care', label: 'Pigmentation-focused care' },
] as const;

export const FREQUENCY_OPTIONS = [
  { value: 'once_daily', label: 'Once daily' },
  { value: 'twice_daily', label: 'Twice daily' },
  { value: 'occasionally', label: 'A few times a week' },
  { value: 'just_started', label: 'Just started / trying it out' },
] as const;

export const FEEDBACK_ISSUE_OPTIONS = [
  { value: 'slow_drying', label: 'Slow drying' },
  { value: 'watery_consistency', label: 'Watery consistency' },
  { value: 'clothing_stains', label: 'Clothing stains' },
  { value: 'insufficient_odour_control', label: 'Insufficient odour control' },
  { value: 'fragrance', label: 'Fragrance' },
  { value: 'stickiness', label: 'Stickiness' },
  { value: 'product_effectiveness', label: 'Product effectiveness' },
  { value: 'other', label: 'Other concerns' },
] as const;

export const STICKINESS_OPTIONS = [
  { value: 'NONE', label: 'None (dry feel)' },
  { value: 'SLIGHT', label: 'Slight tackiness' },
  { value: 'MODERATE', label: 'Moderate stickiness' },
  { value: 'HIGH', label: 'High / uncomfortable' },
] as const;

export function getConcernLabel(value: string): string {
  return CONCERN_OPTIONS.find((o) => o.value === value)?.label ?? value.replace(/_/g, ' ');
}

export function getExpectationLabel(value: string): string {
  return EXPECTATION_OPTIONS.find((o) => o.value === value)?.label ?? value.replace(/_/g, ' ');
}

export function getIssueLabel(value: string): string {
  return FEEDBACK_ISSUE_OPTIONS.find((o) => o.value === value)?.label ?? value.replace(/_/g, ' ');
}
