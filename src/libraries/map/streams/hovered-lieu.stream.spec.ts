import { TestScheduler } from 'rxjs/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { hoverLieu, isLieuHovered$, isLieuHoveredIn, leaveLieu } from './hovered-lieu.stream';

const collect = (id: string) => {
  const values: boolean[] = [];
  const subscription = isLieuHovered$(id).subscribe((value) => values.push(value));
  return { values, stop: () => subscription.unsubscribe() };
};

describe('hovered lieu stream', () => {
  afterEach(() => {
    leaveLieu('a');
    leaveLieu('b');
  });

  it('tells a lieu when it is hovered then left', () => {
    const { values, stop } = collect('a');

    hoverLieu('a');
    leaveLieu('a');
    stop();

    expect(values).toEqual([false, true, false]);
  });

  it('does not notify a lieu when another one is hovered', () => {
    const { values, stop } = collect('a');

    hoverLieu('b');
    leaveLieu('b');
    stop();

    expect(values).toEqual([false]);
  });

  it('keeps the new lieu hovered when the previous one is left afterwards', () => {
    const { values, stop } = collect('b');

    hoverLieu('a');
    hoverLieu('b');
    leaveLieu('a');
    stop();

    expect(values).toEqual([false, true]);
  });
});

describe('isLieuHoveredIn', () => {
  const testScheduler = () => new TestScheduler((actual, expected) => expect(actual).toStrictEqual(expected));

  it('should tell a lieu when it is hovered then left', () => {
    testScheduler().run(({ cold, expectObservable }) => {
      expectObservable(isLieuHoveredIn(cold('n-a-n', { n: undefined, a: 'a' }))('a')).toBe('f-t-f', { f: false, t: true });
    });
  });

  it('should tell a lieu only when its state changes', () => {
    testScheduler().run(({ cold, expectObservable }) => {
      expectObservable(isLieuHoveredIn(cold('n-b-a-a-c', { n: undefined, a: 'a', b: 'b', c: 'c' }))('a')).toBe('f---t---f', {
        f: false,
        t: true
      });
    });
  });
});
