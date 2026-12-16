import { describe, expect, it } from 'vitest';
import { CodeDeTerritoire } from './code-de-territoire';

describe('CodeDeTerritoire', () => {
  it('should accept the code of a territory', () => {
    expect(CodeDeTerritoire('2A')).toBe('2A');
  });

  it('should refuse an empty code', () => {
    expect(() => CodeDeTerritoire('')).toThrow();
  });
});
