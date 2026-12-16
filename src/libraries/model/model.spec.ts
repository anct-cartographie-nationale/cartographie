import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { defineModel } from './model';

const Trigramme = defineModel(z.string().trim().length(3).brand('Trigramme'));

describe('defineModel', () => {
  it('should build a value that its schema accepts', () => {
    expect(Trigramme(' abc ')).toBe('abc');
  });

  it('should refuse a value that its schema refuses', () => {
    expect(() => Trigramme('abcd')).toThrow();
  });

  it('should give its schema, to compose it into another one', () => {
    expect(z.object({ code: Trigramme.schema }).parse({ code: ' abc ' })).toStrictEqual({ code: 'abc' });
  });
});
