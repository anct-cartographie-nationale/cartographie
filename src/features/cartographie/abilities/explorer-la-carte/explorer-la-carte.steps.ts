import assert from 'node:assert';
import { Before, type DataTable, Given, Then, When } from '@cucumber/cucumber';
import { firstValueFrom } from 'rxjs';
import { france, regions } from '@/libraries/collectivites';
import { forgetUserMapCentre, isLastUserMapCentre, niveauDeDetail, setUserMapMove, userMapCentre$ } from '@/libraries/map';
import { tuilesDeFragilite } from './ui/presenters/fragilite-numerique.presenter';
import { positionDeLaCarte } from './ui/presenters/position-de-la-carte.presenter';
import { listeAutourDuCentre } from './ui/presenters/suivi-de-la-carte.presenter';

type Position = ReturnType<typeof positionDeLaCarte>;

const NOM_DU_NIVEAU = { regions: 'régions', departements: 'départements', lieux: 'lieux' };

const NOM_DE_LA_COUCHE: Record<string, string> = {
  department: 'département',
  epci: 'intercommunalité',
  city: 'commune'
};

const etat: {
  niveaux: string[];
  zones: (string | undefined)[];
  positionImposee: { zoom?: number; latitude?: number; longitude?: number };
  dernierePosition: Position | null;
  position?: Position;
  adresse: URL;
  liste?: ReturnType<typeof listeAutourDuCentre>;
} = { niveaux: [], zones: [], positionImposee: {}, dernierePosition: null, adresse: new URL('https://carto.test/') };

const territoireNomme = (nom: string) => {
  const territoire = [...france, ...regions].find((candidat) => candidat.nom === nom);
  assert.ok(territoire, `Territoire inconnu : ${nom}`);
  return territoire;
};

const zooms = (tableau: DataTable): number[] => tableau.raw().flat().map(Number);

const ouvrirLaCarte = (nom: string, retourSurLaDernierePosition: boolean) =>
  positionDeLaCarte({
    territoire: territoireNomme(nom),
    positionImposee: etat.positionImposee,
    dernierePosition: etat.dernierePosition,
    retourSurLaDernierePosition
  });

const deplacerLaCarte = async (latitude: number, longitude: number, zoom: number) => {
  const centre = firstValueFrom(userMapCentre$);
  setUserMapMove({ lat: latitude, lng: longitude, zoom });
  etat.dernierePosition = { latitude, longitude, zoom };
  etat.liste = listeAutourDuCentre(etat.adresse.pathname, etat.adresse.searchParams, await centre);
};

Before(() => {
  forgetUserMapCentre();
  etat.positionImposee = {};
  etat.dernierePosition = null;
});

When('je regarde la carte aux zooms :', (tableau: DataTable) => {
  etat.niveaux = zooms(tableau).map((zoom) => NOM_DU_NIVEAU[niveauDeDetail(zoom)]);
});

Then('la carte montre :', (niveaux: DataTable) => {
  assert.deepStrictEqual(etat.niveaux, niveaux.raw().flat());
});

Given('une intégration centrée sur {float}, {float} au zoom {int}', (latitude: number, longitude: number, zoom: number) => {
  etat.positionImposee = { latitude, longitude, zoom };
});

Given('une intégration au zoom {int}', (zoom: number) => {
  etat.positionImposee = { zoom };
});

When("j'ouvre la carte de {string}", (nom: string) => {
  etat.position = ouvrirLaCarte(nom, false);
});

Then('la carte est centrée sur {string}, à son zoom', (nom: string) => {
  const { zoom, localisation } = territoireNomme(nom);
  assert.deepStrictEqual(etat.position, { zoom, ...localisation });
});

Then('la carte est centrée sur {float}, {float} au zoom {int}', (latitude: number, longitude: number, zoom: number) => {
  assert.deepStrictEqual(etat.position, { latitude, longitude, zoom });
});

Given('(que )je consulte {string}', (adresse: string) => {
  etat.adresse = new URL(adresse, 'https://carto.test');
});

When('je déplace la carte à la main vers {float}, {float} au zoom {int}', deplacerLaCarte);

Given("(que )j'ai déplacé la carte à la main vers {float}, {float} au zoom {int}", deplacerLaCarte);

Then("la liste {string} s'ouvre, avec une étape de plus dans l'historique", (chemin: string) => {
  assert.deepStrictEqual(etat.liste, { navigation: 'push', chemin });
});

Then("la liste {string} s'ouvre, sans étape de plus dans l'historique", (chemin: string) => {
  assert.deepStrictEqual(etat.liste, { navigation: 'replace', chemin });
});

When('je regarde la carte au zoom {int} sans la fragilité numérique', (zoom: number) => {
  etat.zones = [tuilesDeFragilite(false, zoom)?.couche];
});

Then("aucune zone de fragilité n'est affichée", () => {
  assert.deepStrictEqual(etat.zones, [undefined]);
});

When('je demande la fragilité numérique aux zooms :', (tableau: DataTable) => {
  etat.zones = zooms(tableau).map((zoom) => NOM_DE_LA_COUCHE[tuilesDeFragilite(true, zoom)?.couche ?? '']);
});

Then('les zones de fragilité sont découpées par :', (zones: DataTable) => {
  assert.deepStrictEqual(etat.zones, zones.raw().flat());
});

When('je reviens sur la carte autour de {float}, {float}', (lat: number, lng: number) => {
  etat.position = ouvrirLaCarte('France métropolitaine', isLastUserMapCentre({ lat, lng }));
});
