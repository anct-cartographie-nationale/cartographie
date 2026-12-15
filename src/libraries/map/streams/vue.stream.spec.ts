import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { setVue, vue$ } from './vue.stream';

describe('vue', () => {
  it('should start before any map, without zone nor zoom', async () => {
    expect(await firstValueFrom(vue$)).toStrictEqual({ zoom: 0, boundingBox: [0, 0, 0, 0] });
  });

  it('should give the zoom and the bounds together, the zoom rounded to the tenth', async () => {
    setVue({ zoom: 12.3456, boundingBox: [2.2, 48.8, 2.4, 48.9] });

    expect(await firstValueFrom(vue$)).toStrictEqual({ zoom: 12.3, boundingBox: [2.2, 48.8, 2.4, 48.9] });
  });
});
