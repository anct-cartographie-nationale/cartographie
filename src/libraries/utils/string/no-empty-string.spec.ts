import { describe, expect, it } from 'vitest';
import { noEmptyString } from './no-empty-string';

describe('noEmptyString', () => {
  it('should keep a non empty string', () => {
    expect(noEmptyString('Brest')).toBe(true);
  });

  it('should reject an empty string', () => {
    expect(noEmptyString('')).toBe(false);
  });
});
