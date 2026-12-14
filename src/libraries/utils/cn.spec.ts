import { describe, expect, it } from 'vitest';
import { cn } from './cn';

describe('cn', () => {
  it('should join the truthy class names', () => {
    expect(cn('btn', false, undefined, 'btn-primary')).toBe('btn btn-primary');
  });

  it('should keep the last of conflicting tailwind classes', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4');
  });
});
