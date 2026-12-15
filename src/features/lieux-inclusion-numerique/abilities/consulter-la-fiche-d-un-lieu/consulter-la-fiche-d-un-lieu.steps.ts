import assert from 'node:assert';
import { type DataTable, Then, When } from '@cucumber/cucumber';
import { fuseauHoraireDuCodeInsee } from '@/libraries/collectivites';
import type { LieuxRouteResponse } from '@/libraries/inclusion-numerique-api';
import { lieuxReferences } from '../../lieux-inclusion-numerique.cucumber';
import { fetchLieuDetailsFrom } from './implementations/lieux-cache/fetch-lieu-details.query';
import { type Fraicheur, fraicheurDuLieu, origineDesInformations } from './ui/presenters/fraicheur.presenter';
import {
  type OpeningState,
  openingState,
  parseWeekOsmOpeningHours,
  WeekDay,
  type WeekOpeingHours
} from './ui/presenters/opening-hours.presenter';

const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

const SEMAINE: WeekDay[] = [
  WeekDay.Monday,
  WeekDay.Tuesday,
  WeekDay.Wednesday,
  WeekDay.Thursday,
  WeekDay.Friday,
  WeekDay.Saturday,
  WeekDay.Sunday
];

const etat: {
  lieu?: LieuxRouteResponse[number] | undefined;
  semaine?: { jour: string | undefined; horaires: string }[] | undefined;
  ouverture?: { ouvert: boolean; jour?: string | undefined; heure: string | undefined } | undefined;
  fraicheurs: Fraicheur[];
  origine?: string;
} = { fraicheurs: [] };

const jourParJour = (semaine: WeekOpeingHours) =>
  SEMAINE.map((jour) => ({
    jour: JOURS[jour],
    horaires: semaine[jour].map(({ start, end }) => `${start}-${end}`).join(', ')
  }));

const enOuverture = (etatDuLieu: OpeningState | undefined) =>
  etatDuLieu && 'isOpen' in etatDuLieu
    ? {
        ouvert: etatDuLieu.isOpen,
        ...(etatDuLieu.isOpen ? {} : { jour: etatDuLieu.today ? 'aujourd’hui' : JOURS[etatDuLieu.day] }),
        heure: etatDuLieu.time
      }
    : undefined;

When("j'ouvre la fiche du lieu {string}", async (id: string) => {
  etat.lieu = await fetchLieuDetailsFrom(lieuxReferences())(encodeURIComponent(id));
});

When(
  "je lis les horaires {string} d'un lieu de la commune {string} la semaine du lundi 14 décembre 2026",
  (horaires: string, codeInsee: string) => {
    const semaine = parseWeekOsmOpeningHours(
      new Date('2026-12-14T12:00:00+01:00'),
      fuseauHoraireDuCodeInsee(codeInsee)
    )(horaires);
    etat.semaine = semaine && jourParJour(semaine);
  }
);

When(
  "je consulte le {string} la fiche d'un lieu de la commune {string} ouvert {string}",
  (instant: string, codeInsee: string, horaires: string) => {
    etat.ouverture = enOuverture(openingState(new Date(instant), fuseauHoraireDuCodeInsee(codeInsee))(horaires));
  }
);

When("j'évalue au {string} la fraîcheur d'informations mises à jour le :", (maintenant: string, dates: DataTable) => {
  etat.fraicheurs = dates
    .raw()
    .flat()
    .map((date) => fraicheurDuLieu(date === '' ? undefined : date, new Date(maintenant)));
});

When("j'évalue au {string} la fraîcheur d'informations sans date de mise à jour", (maintenant: string) => {
  etat.fraicheurs = [fraicheurDuLieu(undefined, new Date(maintenant))];
});

When("je décris l'origine d'informations mises à jour le {string} via {string}", (date: string, source: string) => {
  etat.origine = origineDesInformations(date, source);
});

When("je décris l'origine d'informations sans date via {string}", (source: string) => {
  etat.origine = origineDesInformations(undefined, source);
});

Then('la fiche présente le lieu {string}', (nom: string) => {
  assert.strictEqual(etat.lieu?.nom, nom);
});

Then("aucune fiche n'est trouvée", () => {
  assert.strictEqual(etat.lieu, undefined);
});

Then('les horaires affichés sont :', (horaires: DataTable) => {
  assert.deepStrictEqual(etat.semaine, horaires.hashes());
});

Then("aucun horaire n'est affiché", () => {
  assert.strictEqual(etat.semaine, undefined);
});

Then("le lieu est ouvert jusqu'à {string}", (heure: string) => {
  assert.deepStrictEqual(etat.ouverture, { ouvert: true, heure });
});

Then('le lieu est fermé et ouvre {string} à {string}', (jour: string, heure: string) => {
  assert.deepStrictEqual(etat.ouverture, { ouvert: false, jour, heure });
});

Then('les informations sont :', (libelles: DataTable) => {
  assert.deepStrictEqual(
    etat.fraicheurs.map(({ libelle }) => libelle),
    libelles.raw().flat()
  );
});

Then("l'explication est {string}", (explication: string) => {
  assert.strictEqual(etat.fraicheurs[0]?.explication, explication);
});

Then("l'origine affichée est {string}", (origine: string) => {
  assert.strictEqual(etat.origine, origine);
});
