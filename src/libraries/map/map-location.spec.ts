import { describe, expect, it } from 'vitest';
import { hasMapLocationChanged, parseMapLocation, toMapViewState } from './map-location';

const stored = { zoom: 12, lat: 48.39, lng: -4.49 };

describe('hasMapLocationChanged', () => {
  it('should not change without any configured field', () => {
    expect(hasMapLocationChanged({}, stored)).toBe(false);
  });

  it('should not change without a stored location', () => {
    expect(hasMapLocationChanged({ zoom: 8, latitude: 45.75, longitude: 4.85 }, null)).toBe(false);
  });

  it('should not change when every configured field is the stored one', () => {
    expect(hasMapLocationChanged({ zoom: 12, latitude: 48.39, longitude: -4.49 }, stored)).toBe(false);
  });

  it('should not change when configured fields are undefined', () => {
    expect(hasMapLocationChanged({ zoom: undefined, latitude: undefined, longitude: undefined }, stored)).toBe(false);
  });

  it('should change for another zoom', () => {
    expect(hasMapLocationChanged({ zoom: 8 }, stored)).toBe(true);
  });

  it('should not change for the same zoom', () => {
    expect(hasMapLocationChanged({ zoom: 12 }, stored)).toBe(false);
  });

  it('should change for another latitude', () => {
    expect(hasMapLocationChanged({ latitude: 45.75 }, stored)).toBe(true);
  });

  it('should not change for the same latitude', () => {
    expect(hasMapLocationChanged({ latitude: 48.39 }, stored)).toBe(false);
  });

  it('should change for another longitude', () => {
    expect(hasMapLocationChanged({ longitude: 4.85 }, stored)).toBe(true);
  });

  it('should not change for the same longitude', () => {
    expect(hasMapLocationChanged({ longitude: -4.49 }, stored)).toBe(false);
  });

  it('should change when only one of the configured fields differs', () => {
    expect(hasMapLocationChanged({ zoom: 12, latitude: 48.39, longitude: 4.85 }, stored)).toBe(true);
  });

  it('should change for a zoom of zero', () => {
    expect(hasMapLocationChanged({ zoom: 0 }, stored)).toBe(true);
  });
});

describe('parseMapLocation', () => {
  it('should read a stored location', () => {
    expect(parseMapLocation('{"zoom":12,"lng":-4.49,"lat":48.39}')).toStrictEqual(stored);
  });

  it('should read nothing without a stored location', () => {
    expect(parseMapLocation(null)).toBeNull();
  });

  it('should read nothing from a stored value of another shape', () => {
    expect(parseMapLocation('{"zoom":12}')).toBeNull();
  });

  it('should read nothing from an empty value', () => {
    expect(parseMapLocation('')).toBeNull();
  });

  it('should read nothing from a stored value that is not an object', () => {
    expect(parseMapLocation('null')).toBeNull();
    expect(parseMapLocation('12')).toBeNull();
  });

  it('should keep only the location from a stored value with more fields', () => {
    expect(parseMapLocation('{"zoom":12,"lng":-4.49,"lat":48.39,"autre":true}')).toStrictEqual(stored);
  });
});

describe('toMapViewState', () => {
  it('should give the view state of a location', () => {
    expect(toMapViewState(stored)).toStrictEqual({ zoom: 12, longitude: -4.49, latitude: 48.39 });
  });

  it('should give no view state without a location', () => {
    expect(toMapViewState(null)).toBeNull();
  });
});
