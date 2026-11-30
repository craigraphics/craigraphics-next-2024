import { describe, expect, it } from 'vitest';
import { formatDate } from '@/lib/utils';

describe('formatDate', () => {
  it('formats YYYY-MM-DD dates in English without timezone shifting', () => {
    expect(formatDate('2024-09-28', 'en')).toBe('September 28, 2024');
    expect(formatDate('2025-01-01', 'en')).toBe('January 1, 2025');
  });

  it('formats YYYY-MM-DD dates in Spanish without timezone shifting', () => {
    expect(formatDate('2024-09-28', 'es')).toBe('28 de septiembre de 2024');
    expect(formatDate('2024-10-10', 'es')).toBe('10 de octubre de 2024');
  });

  it('returns the original string for invalid dates', () => {
    expect(formatDate('not-a-date', 'en')).toBe('not-a-date');
    expect(formatDate('not-a-date', 'es')).toBe('not-a-date');
  });
});
