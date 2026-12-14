import { describe, expect, it } from 'vitest';
import { isSameCentre } from './user-map-move.stream';

describe('isSameCentre', () => {
  it('should be the same centre for equal coordinates', () => {
    expect(isSameCentre({ lat: 48.39, lng: -4.49 }, { lat: 48.39, lng: -4.49 })).toBe(true);
  });

  it('should not be the same centre for another longitude', () => {
    expect(isSameCentre({ lat: 48.39, lng: -4.49 }, { lat: 48.39, lng: -4.25 })).toBe(false);
  });

  it('should not be the same centre as no centre', () => {
    expect(isSameCentre({ lat: 48.39, lng: -4.49 }, undefined)).toBe(false);
  });
});
