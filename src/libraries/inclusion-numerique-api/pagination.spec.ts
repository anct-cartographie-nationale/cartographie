import { describe, expect, it } from 'vitest';
import { paginationSchema } from './pagination';

describe('paginationSchema', () => {
  it('should read the page and the limit', () => {
    expect(paginationSchema(20).parse({ page: '3', limit: '50' })).toStrictEqual({ page: 3, limit: 50 });
  });

  it('should fall back to the first page and the default limit', () => {
    expect(paginationSchema(20).parse({})).toStrictEqual({ page: 1, limit: 20 });
  });

  it('should fall back on a negative page and an invalid limit', () => {
    expect(paginationSchema(20).parse({ page: '-1', limit: 'abc' })).toStrictEqual({ page: 1, limit: 20 });
  });
});
