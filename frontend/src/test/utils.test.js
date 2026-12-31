import { describe, expect, it } from 'vitest';
import { matchesSearch } from '../utils/search';
import { formatPrice, humanize } from '../utils/format';
import { homeFor } from '../utils/roles';

describe('matchesSearch', () => {
  it('matches every word in any order', () => {
    expect(matchesSearch('saree cotton', 'Handloom Cotton Saree')).toBe(true);
  });
  it('fails when one word is missing', () => {
    expect(matchesSearch('silk saree', 'Handloom Cotton Saree')).toBe(false);
  });
  it('matches everything when the search is empty', () => {
    expect(matchesSearch('   ', 'Anything')).toBe(true);
  });
});

describe('formatting', () => {
  it('formats prices in rupees', () => {
    expect(formatPrice(1499)).toBe('₹1,499');
  });
  it('turns codes into words', () => {
    expect(humanize('not_applicable')).toBe('Not applicable');
  });
  it('sends each role to its own home page', () => {
    expect(homeFor('admin')).toBe('/admin/dashboard');
    expect(homeFor('vendor')).toBe('/vendor/dashboard');
    expect(homeFor('customer')).toBe('/');
  });
});
