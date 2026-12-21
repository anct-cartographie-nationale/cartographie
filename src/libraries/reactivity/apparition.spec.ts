import { firstValueFrom, NEVER, of, Subject, toArray } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { premiereApparition } from './apparition';

describe('premiereApparition', () => {
  it('should emit once, when the element becomes visible for the first time, and then complete', async () => {
    const apparitions = await firstValueFrom(premiereApparition(of(false, false, true, false, true)).pipe(toArray()));

    expect(apparitions).toStrictEqual([true]);
  });

  it('should not emit while the element stays hidden', () => {
    const visibilites$ = new Subject<boolean>();
    const apparitions: true[] = [];

    premiereApparition(visibilites$).subscribe((apparition) => apparitions.push(apparition));
    visibilites$.next(false);
    visibilites$.next(false);

    expect(apparitions).toStrictEqual([]);
  });

  it('should stop listening to visibility once the element has appeared', () => {
    const visibilites$ = new Subject<boolean>();

    premiereApparition(visibilites$).subscribe();
    visibilites$.next(true);

    expect(visibilites$.observed).toBe(false);
  });

  it('should keep waiting for an element that never reports its visibility', () => {
    const apparitions: true[] = [];

    premiereApparition(NEVER).subscribe((apparition) => apparitions.push(apparition));

    expect(apparitions).toStrictEqual([]);
  });
});
