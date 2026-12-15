import { describe, expect, it } from 'vitest';
import { cadrage } from './cadrage';

const cher = { zoom: 8, localisation: { latitude: 47.06, longitude: 2.49 } };

describe('cadrage', () => {
  it('should frame the territory without any imposed framing', () => {
    expect(cadrage(cher, {})).toEqual({ zoom: 8, latitude: 47.06, longitude: 2.49 });
  });

  it('should keep an imposed zoom closer than the one of the territory', () => {
    expect(cadrage(cher, { zoom: 11 }).zoom).toBe(11);
  });

  it('should ignore an imposed zoom farther than the one of the territory', () => {
    expect(cadrage(cher, { zoom: 6 }).zoom).toBe(8);
  });

  it('should keep the zoom of the territory when the imposed zoom is the same', () => {
    expect(cadrage(cher, { zoom: 8 }).zoom).toBe(8);
  });

  it('should keep the imposed latitude', () => {
    expect(cadrage(cher, { latitude: 47.081 }).latitude).toBe(47.081);
  });

  it('should keep the imposed longitude', () => {
    expect(cadrage(cher, { longitude: 2.398 }).longitude).toBe(2.398);
  });

  it('should frame the territory when the imposed values are undefined', () => {
    expect(cadrage(cher, { zoom: undefined, latitude: undefined, longitude: undefined })).toEqual({
      zoom: 8,
      latitude: 47.06,
      longitude: 2.49
    });
  });
});
