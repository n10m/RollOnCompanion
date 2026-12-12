export const CONCERN_LABELS: Record<string, string> = {
  underarm_pigmentation: 'Underarm Pigmentation',
  body_odour: 'Body Odour',
  excessive_sweating: 'Excessive Sweating',
  skin_sensitivity: 'Skin Sensitivity',
  general_care: 'General Underarm Care',
};

export const EXPECTATION_LABELS: Record<string, string> = {
  quick_drying: 'Quick Drying',
  non_sticky: 'Non-Sticky Application',
  mild_fragrance: 'Mild Fragrance',
  clothing_stain_avoidance: 'Clothing-Stain Avoidance',
  odour_protection: 'Odour Protection',
  pigmentation_focused_care: 'Pigmentation-Focused Care',
};

export const ISSUE_LABELS: Record<string, string> = {
  slow_drying: 'Slow drying',
  watery_consistency: 'Watery consistency',
  clothing_stains: 'Clothing stains',
  insufficient_odour_control: 'Insufficient odour control',
  fragrance: 'Fragrance',
  stickiness: 'Stickiness',
  product_effectiveness: 'Product effectiveness',
  other: 'Other concerns',
};

export const VALID_CONCERNS = Object.keys(CONCERN_LABELS);
export const VALID_EXPECTATIONS = Object.keys(EXPECTATION_LABELS);
export const VALID_ISSUES = Object.keys(ISSUE_LABELS);

export function formatLabel(map: Record<string, string>, key: string): string {
  return map[key] || key.replace(/_/g, ' ');
}
