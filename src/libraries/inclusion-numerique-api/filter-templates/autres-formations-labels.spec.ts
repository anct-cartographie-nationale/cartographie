import { describe, expect, it } from 'vitest';
import { autresFormationsLabelsContainsFilter } from './autres-formations-labels';

describe('autresFormationsLabelsContainsFilter', () => {
  it('should build a contains filter', () => {
    expect(autresFormationsLabelsContainsFilter('QPV')).toBe('autres_formations_labels.cs.{QPV}');
  });
});
