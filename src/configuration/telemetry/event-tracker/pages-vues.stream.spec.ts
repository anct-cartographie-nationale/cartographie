import { filter, firstValueFrom, of, Subject, toArray } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { estUnDeplacementDeLaCarte, pagesVues } from './pages-vues.stream';

const compter = (adresses: string[]): Promise<string[]> =>
  firstValueFrom(
    of(...adresses).pipe(
      pagesVues(() => of('Titre')),
      toArray()
    )
  );

describe('déplacement de la carte', () => {
  it.each([
    ['quand la liste commence à suivre la carte', '/bretagne/finistere', '/autour?lat=48.2&lng=-3.7'],
    ['quand elle continue de la suivre', '/autour?lat=48.2&lng=-3.7', '/autour?lat=48.1&lng=-3.4'],
    ['quand elle quitte une adresse cherchée', '/autour?lat=45.7&lng=4.8&adresse=Lyon', '/autour?lat=45.6&lng=4.7'],
    ['quand elle quitte la deuxième page', '/bretagne?page=2', '/autour?lat=48.2&lng=-3.7'],
    [
      'quand les filtres restent les mêmes, dans un autre ordre',
      '/bretagne?source=a&services=Aide',
      '/autour?services=Aide&source=a&lat=48.2&lng=-3.7'
    ],
    ['quand l’adresse écrit la première page', '/bretagne?page=1', '/autour?lat=48.2&lng=-3.7&page=1'],
    ['quand le site est sous un chemin', '/carte/bretagne', '/carte/autour?lat=48.2&lng=-3.7']
  ])('reconnu %s', (_, precedente, suivante) => {
    expect(estUnDeplacementDeLaCarte(precedente, suivante)).toBe(true);
  });

  it.each([
    ['une autre page', '/bretagne', '/bretagne/finistere'],
    ['une adresse cherchée', '/autour?lat=48.2&lng=-3.7', '/autour?lat=45.7&lng=4.8&adresse=Lyon'],
    ['la position du visiteur', '/autour?lat=48.2&lng=-3.7', '/autour?lat=45.7&lng=4.8&geolocalise=1'],
    ['la page suivante de la liste', '/autour?lat=48.2&lng=-3.7', '/autour?lat=48.2&lng=-3.7&page=2'],
    ['un filtre', '/autour?lat=48.2&lng=-3.7', '/autour?lat=48.2&lng=-3.7&services=Aide']
  ])('distingué de %s', (_, precedente, suivante) => {
    expect(estUnDeplacementDeLaCarte(precedente, suivante)).toBe(false);
  });
});

describe('pages vues', () => {
  it('compte la première page, même centrée sur la carte', async () => {
    expect(await compter(['/autour?lat=48.2&lng=-3.7'])).toEqual(['/autour?lat=48.2&lng=-3.7']);
  });

  it('compte chaque page, sans les déplacements de la carte', async () => {
    expect(
      await compter(['/', '/bretagne', '/autour?lat=48.2&lng=-3.7', '/autour?lat=48.1&lng=-3.4', '/bretagne/finistere'])
    ).toEqual(['/', '/bretagne', '/bretagne/finistere']);
  });

  it('attend que le titre de la page soit affiché', () => {
    const titre$ = new Subject<string>();
    const comptees: string[] = [];
    of('/bretagne')
      .pipe(pagesVues(() => titre$))
      .subscribe((adresse) => comptees.push(adresse));

    expect(comptees).toEqual([]);

    titre$.next('Bretagne');
    titre$.next('Finistère');

    expect(comptees).toEqual(['/bretagne']);
  });

  it('attend le titre de la nouvelle page quand un titre de la précédente est encore affiché', () => {
    const adresses$ = new Subject<string>();
    const titres$ = new Subject<string>();
    const comptees: string[] = [];
    adresses$
      .pipe(pagesVues((titreDeLaPagePrecedente) => titres$.pipe(filter((titre) => titre !== titreDeLaPagePrecedente))))
      .subscribe((adresse) => comptees.push(adresse));

    adresses$.next('/bretagne');
    titres$.next('Bretagne');
    adresses$.next('/bretagne/finistere');
    titres$.next('Bretagne');

    expect(comptees).toEqual(['/bretagne']);

    titres$.next('Finistère');

    expect(comptees).toEqual(['/bretagne', '/bretagne/finistere']);
  });

  it('compare le titre à celui de la dernière page comptée, pas d’une page quittée avant d’avoir le sien', () => {
    const adresses$ = new Subject<string>();
    const titres$ = new Subject<string>();
    const comptees: string[] = [];
    adresses$
      .pipe(pagesVues((titreDeLaPagePrecedente) => titres$.pipe(filter((titre) => titre !== titreDeLaPagePrecedente))))
      .subscribe((adresse) => comptees.push(adresse));

    adresses$.next('/bretagne');
    titres$.next('Bretagne');
    adresses$.next('/bretagne/finistere');
    adresses$.next('/bretagne/morbihan');
    titres$.next('Bretagne');
    titres$.next('Morbihan');

    expect(comptees).toEqual(['/bretagne', '/bretagne/morbihan']);
  });
});
