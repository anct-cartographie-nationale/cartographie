import { describe, expect, it } from 'vitest';
import { LONGUEUR_MAXIMALE_DE_LA_RECHERCHE, rechercheParNomBornee } from './recherche-par-nom';

const nomDeCentDixNeufCaracteres =
  "Accompagnement social et professionnel des jeunes de 16 à 25 ans déscolarisés des territoires d'Argenteuil et de Bezons";

describe('rechercheParNomBornee', () => {
  it('should keep a search within the limit of the API', () => {
    expect(rechercheParNomBornee('Médiathèque')).toBe('Médiathèque');
  });

  it('should keep a search of exactly the limit of the API', () => {
    const saisie = 'a'.repeat(LONGUEUR_MAXIMALE_DE_LA_RECHERCHE);

    expect(rechercheParNomBornee(saisie)).toBe(saisie);
  });

  it('should keep the beginning of a name longer than the limit of the API, which still finds the lieu', () => {
    expect(rechercheParNomBornee(nomDeCentDixNeufCaracteres)).toBe(
      "Accompagnement social et professionnel des jeunes de 16 à 25 ans déscolarisés des territoires d'Arge"
    );
  });
});
