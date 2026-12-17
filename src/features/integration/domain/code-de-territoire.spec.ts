import { describe, expect, it } from 'vitest';
import { CodeDeTerritoire } from './code-de-territoire';

describe('CodeDeTerritoire', () => {
  it('should accept the code of a territory', () => {
    expect(CodeDeTerritoire('2A')).toBe('2A');
  });

  it('should accept the IGN identifier of an EPCI', () => {
    expect(CodeDeTerritoire('EPCI____0000002150236789')).toBe('EPCI____0000002150236789');
  });

  it('should refuse a code of 51 characters', () => {
    expect(() => CodeDeTerritoire('a'.repeat(51))).toThrow();
  });

  it('should refuse an empty code', () => {
    expect(() => CodeDeTerritoire('')).toThrow();
  });
});
