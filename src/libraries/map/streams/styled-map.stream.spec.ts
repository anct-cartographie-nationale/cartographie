import { firstValueFrom, take, toArray } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { createStyledMapStream } from './styled-map.stream';

describe('styled map stream', () => {
  it('should emit a map once, however many times its style data changes', async () => {
    const { styledMap, firstStyledMap$ } = createStyledMapStream<string>();
    const firstStyledMaps = firstValueFrom(firstStyledMap$.pipe(take(2), toArray()));

    styledMap('first map');
    styledMap('first map');
    styledMap('second map');

    expect(await firstStyledMaps).toEqual(['first map', 'second map']);
  });

  it('should emit a map styled before anyone listens', async () => {
    const { styledMap, firstStyledMap$ } = createStyledMapStream<string>();

    styledMap('map');

    expect(await firstValueFrom(firstStyledMap$)).toBe('map');
  });
});
