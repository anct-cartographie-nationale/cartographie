import { BehaviorSubject, take } from 'rxjs';
import { TestScheduler } from 'rxjs/testing';
import { afterEach, describe, expect, it } from 'vitest';
import {
  forgetUserMapCentre,
  isLastUserMapCentre,
  isSameCentre,
  type MapCentre,
  setUserMapMove,
  type UserMapMove,
  userMapCentre$,
  userMapCentreFrom
} from './user-map-move.stream';

describe('isSameCentre', () => {
  it('should be the same centre for equal coordinates', () => {
    expect(isSameCentre({ lat: 48.39, lng: -4.49 }, { lat: 48.39, lng: -4.49 })).toBe(true);
  });

  it('should not be the same centre for another longitude', () => {
    expect(isSameCentre({ lat: 48.39, lng: -4.49 }, { lat: 48.39, lng: -4.25 })).toBe(false);
  });

  it('should not be the same centre for another latitude', () => {
    expect(isSameCentre({ lat: 48.39, lng: -4.49 }, { lat: 47.99, lng: -4.49 })).toBe(false);
  });

  it('should not be the same centre as no centre', () => {
    expect(isSameCentre({ lat: 48.39, lng: -4.49 }, undefined)).toBe(false);
  });

  it('should not be the same centre when there was no centre', () => {
    expect(isSameCentre(undefined, { lat: 48.39, lng: -4.49 })).toBe(false);
  });

  it('should be the same centre when there is no centre at all', () => {
    expect(isSameCentre(undefined, undefined)).toBe(true);
  });
});

const testScheduler = () => new TestScheduler((actual, expected) => expect(actual).toStrictEqual(expected));

const BREST = { lat: 48.39, lng: -4.49, zoom: 12 };
const QUIMPER = { lat: 47.996, lng: -4.102, zoom: 12 };

describe('userMapCentreFrom', () => {
  it('should give the centre of a move once the map has settled for 400 ms', () => {
    testScheduler().run(({ cold, expectObservable }) => {
      expectObservable(userMapCentreFrom(cold('a', { a: BREST }), new BehaviorSubject<MapCentre | undefined>(undefined))).toBe(
        '400ms a',
        { a: { lat: 48.39, lng: -4.49 } }
      );
    });
  });

  it('should only give the centre of the last move among moves closer than 400 ms', () => {
    testScheduler().run(({ cold, expectObservable }) => {
      expectObservable(
        userMapCentreFrom(cold('a 399ms b', { a: BREST, b: QUIMPER }), new BehaviorSubject<MapCentre | undefined>(undefined))
      ).toBe('800ms b', { b: { lat: 47.996, lng: -4.102 } });
    });
  });

  it('should give the centre of each move settled for 400 ms', () => {
    testScheduler().run(({ cold, expectObservable }) => {
      expectObservable(
        userMapCentreFrom(cold('a 400ms b', { a: BREST, b: QUIMPER }), new BehaviorSubject<MapCentre | undefined>(undefined))
      ).toBe('400ms a 400ms b', { a: { lat: 48.39, lng: -4.49 }, b: { lat: 47.996, lng: -4.102 } });
    });
  });

  it('should ignore moves zoomed out to 9 or less', () => {
    testScheduler().run(({ cold, expectObservable }) => {
      expectObservable(
        userMapCentreFrom(
          cold('a 99ms b', { a: QUIMPER, b: { ...BREST, zoom: 9 } }),
          new BehaviorSubject<MapCentre | undefined>(undefined)
        )
      ).toBe('400ms a', { a: { lat: 47.996, lng: -4.102 } });
    });
  });

  it('should round the centre to three decimals', () => {
    testScheduler().run(({ cold, expectObservable }) => {
      expectObservable(
        userMapCentreFrom(
          cold('a', { a: { lat: 48.390_49, lng: -4.489_51, zoom: 12 } }),
          new BehaviorSubject<MapCentre | undefined>(undefined)
        )
      ).toBe('400ms a', { a: { lat: 48.39, lng: -4.49 } });
    });
  });

  it('should not give again the last centre given', () => {
    testScheduler().run(({ cold, expectObservable }) => {
      expectObservable(
        userMapCentreFrom(
          cold('a 400ms b', { a: BREST, b: { ...BREST, lat: 48.390_1 } }),
          new BehaviorSubject<MapCentre | undefined>(undefined)
        )
      ).toBe('400ms a', { a: { lat: 48.39, lng: -4.49 } });
    });
  });

  it('should not give a centre that is already the last one known', () => {
    testScheduler().run(({ cold, expectObservable }) => {
      expectObservable(
        userMapCentreFrom(cold('a', { a: BREST }), new BehaviorSubject<MapCentre | undefined>({ lat: 48.39, lng: -4.49 }))
      ).toBe('');
    });
  });

  it('should remember the last centre given', () => {
    const lastCentre$ = new BehaviorSubject<MapCentre | undefined>(undefined);

    testScheduler().run(({ cold, expectObservable }) => {
      userMapCentreFrom(cold('a', { a: BREST }), lastCentre$).subscribe();
      expectObservable(lastCentre$).toBe('u 399ms a', { u: undefined, a: { lat: 48.39, lng: -4.49 } });
    });
  });
});

const settleTheMapOn = (move: UserMapMove) => {
  testScheduler().run(({ cold }) => {
    userMapCentre$.pipe(take(1)).subscribe();
    cold('a', { a: move }).subscribe(setUserMapMove);
  });
};

describe('last centre the user settled the map on', () => {
  afterEach(() => {
    forgetUserMapCentre();
  });

  it('should be the centre of the last settled move', () => {
    settleTheMapOn(BREST);

    expect(isLastUserMapCentre({ lat: 48.39, lng: -4.49 })).toBe(true);
  });

  it('should not be another centre', () => {
    settleTheMapOn(BREST);

    expect(isLastUserMapCentre({ lat: 47.996, lng: -4.102 })).toBe(false);
  });

  it('should be forgotten', () => {
    settleTheMapOn(BREST);
    forgetUserMapCentre();

    expect(isLastUserMapCentre({ lat: 48.39, lng: -4.49 })).toBe(false);
  });
});
