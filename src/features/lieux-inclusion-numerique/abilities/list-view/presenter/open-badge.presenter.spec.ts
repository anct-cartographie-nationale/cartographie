import { describe, expect, it } from 'vitest';
import { isOpenAt } from './open-badge.presenter';

describe('open badge presenter', () => {
  it('should be open at 10:00 in Paris for a metropolitan lieu open in the morning', () => {
    expect(isOpenAt(new Date('2026-12-14T09:00:00Z'), 'Europe/Paris')('Mo-Fr 09:00-12:00')).toBe(true);
  });

  it('should be open at 09:15 in La Reunion while it is only 06:15 in Paris', () => {
    expect(isOpenAt(new Date('2026-12-15T05:15:00Z'), 'Indian/Reunion')('Mo-Fr 08:30-12:00')).toBe(true);
  });

  it('should be open at 17:15 in Guadeloupe while it is already 22:15 in Paris', () => {
    expect(isOpenAt(new Date('2026-12-15T21:15:00Z'), 'America/Guadeloupe')('Mo-Fr 14:00-18:00')).toBe(true);
  });

  it('should be closed at 09:15 in Paris for a lieu of Guyane where it is 05:15', () => {
    expect(isOpenAt(new Date('2026-12-15T08:15:00Z'), 'America/Cayenne')('Mo-Fr 08:00-12:00')).toBe(false);
  });

  it('should not be open when opening hours are not formatted properly', () => {
    expect(isOpenAt(new Date('2026-12-14T09:00:00Z'), 'Europe/Paris')('Mo-AM 09:00-12:00')).toBe(false);
  });
});
