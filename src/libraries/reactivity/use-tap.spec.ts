import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { type Observable, Subject } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { useTap } from './use-tap';

const Ecoute = ({ de$, noter }: { de$: Observable<string>; noter: (valeur: string) => void }) => {
  useTap(de$, noter);
  return null;
};

describe('useTap', () => {
  it('should hand each value of the stream to the latest callback, until unmounted', async () => {
    const racine = createRoot(document.createElement('div'));
    const ville$ = new Subject<string>();
    const notees: string[] = [];

    await act(async () =>
      racine.render(createElement(Ecoute, { de$: ville$, noter: (valeur) => notees.push(`premier ${valeur}`) }))
    );
    await act(async () => ville$.next('Brest'));
    await act(async () =>
      racine.render(createElement(Ecoute, { de$: ville$, noter: (valeur) => notees.push(`second ${valeur}`) }))
    );
    await act(async () => ville$.next('Quimper'));
    await act(async () => racine.render(null));

    expect(notees).toStrictEqual(['premier Brest', 'second Quimper']);
    expect(ville$.observed).toBe(false);
  });

  it('should listen to a new stream given on render', async () => {
    const racine = createRoot(document.createElement('div'));
    const ville$ = new Subject<string>();
    const autreVille$ = new Subject<string>();
    const notees: string[] = [];
    const noter = (valeur: string) => notees.push(valeur);

    await act(async () => racine.render(createElement(Ecoute, { de$: ville$, noter })));
    await act(async () => racine.render(createElement(Ecoute, { de$: autreVille$, noter })));
    await act(async () => autreVille$.next('Quimper'));
    await act(async () => racine.render(null));

    expect(notees).toStrictEqual(['Quimper']);
  });
});
