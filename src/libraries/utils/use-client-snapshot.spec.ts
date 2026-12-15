import { act, createElement, type ReactElement } from 'react';
import { createPortal } from 'react-dom';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { useClientSnapshot } from './use-client-snapshot';

const Adresse = () => createElement('output', null, useClientSnapshot(() => document.location.hostname) ?? 'inconnue');

const Emplacement = () => {
  const emplacement = useClientSnapshot(() => document.getElementById('emplacement') ?? document.body);
  return emplacement ? createPortal('Aller au contenu', emplacement) : null;
};

const Page = ({ nom }: { nom: string }) =>
  createElement('main', { id: nom }, createElement('div', { id: 'emplacement' }), createElement(Emplacement));

const hydrater = async (element: ReactElement) => {
  const conteneur = document.createElement('div');
  conteneur.innerHTML = renderToString(element);
  const erreurs: unknown[] = [];
  await act(async () => hydrateRoot(conteneur, element, { onRecoverableError: (erreur) => erreurs.push(erreur) }));
  return { texte: conteneur.textContent, erreurs };
};

const afficherALaSuite = async (...elements: ReactElement[]) => {
  const conteneur = document.body.appendChild(document.createElement('div'));
  const racine = createRoot(conteneur);
  for (const element of elements) {
    await act(async () => racine.render(element));
  }
  const texte = document.getElementById('emplacement')?.textContent;
  await act(async () => racine.unmount());
  conteneur.remove();
  return texte;
};

describe('useClientSnapshot', () => {
  it('should have no value on the server', () => {
    expect(renderToString(createElement(Adresse))).toBe('<output>inconnue</output>');
  });

  it('should read the value in the browser once hydrated', async () => {
    const { texte } = await hydrater(createElement(Adresse));

    expect(texte).toBe('localhost');
  });

  it('should hydrate the server markup without mismatch', async () => {
    const { erreurs } = await hydrater(createElement(Adresse));

    expect(erreurs).toStrictEqual([]);
  });

  it('should find an element displayed at the same time as its reader', async () => {
    expect(await afficherALaSuite(createElement(Page, { nom: 'accueil' }))).toBe('Aller au contenu');
  });

  it('should leave the element of the previous page for the one of the next page', async () => {
    const texte = await afficherALaSuite(
      createElement(Page, { key: 'mentions', nom: 'mentions' }),
      createElement(Page, { key: 'accueil', nom: 'accueil' })
    );

    expect(texte).toBe('Aller au contenu');
  });
});
