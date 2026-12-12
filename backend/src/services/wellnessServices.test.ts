import { describe, it, expect } from 'vitest';
import { generatePersonalisedRoutine } from './routineGeneratorService';
import { KNOWLEDGE_ARTICLES } from './knowledgeHubService';

describe('Care Routine & Knowledge Hub Services', () => {
  it('generates a complete 6-step personalised daily care routine', () => {
    const res = generatePersonalisedRoutine({
      skinSensitivity: 'Sensitive',
      fragrancePreference: 'Mild',
      activityLevel: 'Active',
      routineTiming: 'morning',
    });

    expect(res.title).toContain('Morning');
    expect(res.steps).toHaveLength(6);
    expect(res.steps.map((s) => s.category)).toEqual([
      'Morning Care',
      'Product Application',
      'Application Quantity',
      'Drying Guidance',
      'Daily Hygiene',
      'Usage Precautions',
    ]);
    expect(res.steps[5].detail).toContain('24-hour patch test');
  });

  it('provides focused underarm skincare knowledge hub articles without prohibited jargon', () => {
    expect(KNOWLEDGE_ARTICLES).toHaveLength(5);
    const serialized = JSON.stringify(KNOWLEDGE_ARTICLES).toLowerCase();
    expect(serialized).not.toContain('complaint');
    expect(serialized).not.toContain('pain point');
    expect(serialized).not.toContain('survey');
  });
});
