import { describe, expect, it } from 'vitest';
import { aggregateByDepartement } from './aggregate-by-departement';

describe('aggregateByDepartement', () => {
  it('should count code_insee by department for metropolitan France', () => {
    expect(aggregateByDepartement(['75001', '75002', '75003', '69001', '69002'])).toStrictEqual(
      new Map([
        ['75', 3],
        ['69', 2]
      ])
    );
  });

  it('should handle overseas 3-digit department codes', () => {
    expect(aggregateByDepartement(['97105', '97106', '97209', '97302', '97411', '97608'])).toStrictEqual(
      new Map([
        ['971', 2],
        ['972', 1],
        ['973', 1],
        ['974', 1],
        ['976', 1]
      ])
    );
  });

  it('should return empty map for empty input', () => {
    expect(aggregateByDepartement([])).toStrictEqual(new Map());
  });
});
