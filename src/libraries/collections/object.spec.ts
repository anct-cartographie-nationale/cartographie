import { describe, expect, it } from 'vitest';
import { ifPresent, pick } from './object';

describe('pick', () => {
  it('should keep only the given keys', () => {
    expect(
      pick<{ id: string; nom: string; secret: string }, 'id' | 'nom'>(['id', 'nom'])({ id: '1', nom: 'Mairie', secret: 'x' })
    ).toStrictEqual({
      id: '1',
      nom: 'Mairie'
    });
  });
});

describe('ifPresent', () => {
  it('should give a field for a value', () => {
    expect(ifPresent('telephone', '0102030405')).toStrictEqual({ telephone: '0102030405' });
  });

  it('should give no field without a value', () => {
    expect(ifPresent('telephone', undefined)).toStrictEqual({});
  });
});
