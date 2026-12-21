import { describe, expect, it } from 'vitest';
import { autourSchema } from './autour.schema';

describe('autourSchema', () => {
  it('parses coordinates, address and commune', () => {
    expect(autourSchema.parse({ lat: '48.45', lng: '-4.25', adresse: ' 59 rue de Brest ', commune: '29103' })).toEqual({
      lat: 48.45,
      lng: -4.25,
      adresse: '59 rue de Brest',
      commune: '29103'
    });
  });

  it('rejects missing or empty coordinates', () => {
    expect(autourSchema.safeParse({ lng: '-4.25' }).success).toBe(false);
    expect(autourSchema.safeParse({ lat: '', lng: '-4.25' }).success).toBe(false);
  });

  it('rejects out of range coordinates', () => {
    expect(autourSchema.safeParse({ lat: '91', lng: '0' }).success).toBe(false);
    expect(autourSchema.safeParse({ lat: '0', lng: '181' }).success).toBe(false);
  });

  it('drops an invalid commune without rejecting the coordinates', () => {
    expect(autourSchema.parse({ lat: '48', lng: '-4', commune: 'abc' }).commune).toBeUndefined();
  });

  it('accepts a Corsican commune code', () => {
    expect(autourSchema.parse({ lat: '42', lng: '9', commune: '2A004' }).commune).toBe('2A004');
  });
});
