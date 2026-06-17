import { formatCurrency, formatSignedCurrency } from './shared-utils';

describe('formatting helpers', () => {
  it('formats currency values', () => {
    expect(formatCurrency(3800)).toBe('$3,800');
  });

  it('formats signed currency values', () => {
    expect(formatSignedCurrency(-2.35)).toBe('-$2.35');
  });
});
