import { describe, expect, it } from 'vitest';
import { pageSchema } from './page.schema';

describe('pageSchema', () => {
  it('should read a page number', () => {
    expect(pageSchema.parse('4')).toBe(4);
  });

  it('should fall back to the first page when the page is not a number', () => {
    expect(pageSchema.parse('quatre')).toBe(1);
  });

  it('should fall back to the first page when the page is zero', () => {
    expect(pageSchema.parse('0')).toBe(1);
  });
});
