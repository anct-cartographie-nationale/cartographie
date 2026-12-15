import { act, createElement, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { BehaviorSubject, type Observable, Subject, throwError } from 'rxjs';
import { afterEach, describe, expect, it } from 'vitest';
import { useSubscribe } from './use-subscribe';

const Valeur = ({ de$, depart }: { de$: Observable<string>; depart?: string }) => {
  const [derniere, erreur] = useSubscribe(de$, depart);
  return createElement('output', null, erreur ? `erreur : ${erreur.message}` : (derniere ?? 'rien'));
};

const conteneur = document.createElement('div');
const racine = createRoot(conteneur);

const afficher = async (element: ReactElement) => {
  await act(async () => racine.render(element));
};

afterEach(async () => {
  await act(async () => racine.render(null));
});

describe('useSubscribe', () => {
  it('should show the start value before the stream emits', async () => {
    await afficher(createElement(Valeur, { de$: new Subject<string>(), depart: 'Brest' }));

    expect(conteneur.textContent).toBe('Brest');
  });

  it('should follow the values of the stream', async () => {
    const ville$ = new BehaviorSubject('Brest');
    await afficher(createElement(Valeur, { de$: ville$ }));

    await act(async () => ville$.next('Quimper'));

    expect(conteneur.textContent).toBe('Quimper');
  });

  it('should give the error of the stream', async () => {
    await afficher(createElement(Valeur, { de$: throwError(() => new Error('coupure')) }));

    expect(conteneur.textContent).toBe('erreur : coupure');
  });

  it('should stop listening once unmounted', async () => {
    const ville$ = new BehaviorSubject('Brest');
    await afficher(createElement(Valeur, { de$: ville$ }));

    await act(async () => racine.render(null));

    expect(ville$.observed).toBe(false);
  });

  it('should follow a new stream given on render', async () => {
    await afficher(createElement(Valeur, { de$: new BehaviorSubject('Brest') }));

    await afficher(createElement(Valeur, { de$: new BehaviorSubject('Quimper') }));

    expect(conteneur.textContent).toBe('Quimper');
  });
});
