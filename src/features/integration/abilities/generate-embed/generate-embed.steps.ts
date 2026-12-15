import assert from 'node:assert';
import { assertMatchesDataTable } from '@arckit/cucumber';
import { type DataTable, Given, Then, When } from '@cucumber/cucumber';
import {
  buildIframeHtml,
  buildIntegrationUrl,
  buildWebComponentHtml,
  contrastColor,
  flushPending,
  type IntegrationRequest,
  integrationRequestSchema,
  integrationRequestSubject,
  receiveRequest,
  type Territoire,
  type ThrottleEntry,
  territoireFromCommune,
  territoireFromDepartement,
  territoireFromEpci,
  territoireFromRegion,
  type Vue
} from '@/features/integration/domain';
import { departements, regions } from '@/libraries/collectivites';
import { prevenirLEquipe } from './domain/prevenir-l-equipe';

const SITE = 'https://cartographie.societenumerique.gouv.fr/';

const LYON = { latitude: 45.758, longitude: 4.835 };

const etat: {
  territoires: Record<string, string>[];
  territoire?: Territoire;
  lien?: string;
  attributs?: Record<string, string>;
  versions: string[];
  libelles: string[];
  messages: IntegrationRequest[];
  suivi?: ThrottleEntry | undefined;
  report?: string | undefined;
  envoyee?: IntegrationRequest | null;
} = { territoires: [], libelles: [], messages: [], versions: [] };

const heure = (texte: string): number => new Date(`2026-12-14T${texte}:00Z`).getTime();

const enHeure = (instant: number): string => new Date(instant).toISOString().slice(11, 16);

const liste = (valeur: string): string[] =>
  valeur
    .split(',')
    .map((element) => element.trim())
    .filter((element) => element !== '');

const VERSION_PUBLIEE = /@gouvfr-anct\/cartographie-nationale@([^/]+)\//g;

const ATTRIBUT = /([a-z-]+)="([^"]*)"/g;

const attributs = (html: string): Record<string, string> =>
  Object.fromEntries([...html.matchAll(ATTRIBUT)].map(([, nom = '', valeur = '']) => [nom, valeur]));

const balise = (html: string, nom: string): string => html.match(new RegExp(`<${nom}[\\s\\S]*?>`))?.[0] ?? '';

type LigneDeTerritoire = Record<string, string>;

const TERRITOIRES: Record<string, (ligne: LigneDeTerritoire) => Territoire | undefined> = {
  région: ({ code }) => {
    const region = regions.find((candidate) => candidate.code === code);
    return region && territoireFromRegion(region);
  },
  département: ({ code }) => {
    const departement = departements.find((candidate) => candidate.code === code);
    return departement && territoireFromDepartement(departement, regions);
  },
  commune: ({ code = '', nom = '' }) =>
    territoireFromCommune({ code, nom, codeDepartement: code.slice(0, 2), localisation: LYON }, departements, regions),
  intercommunalité: ({ code = '', nom = '', communes = '' }) =>
    territoireFromEpci({ code, nom, communes: liste(communes), localisation: LYON }, departements, regions)
};

const territoireChoisi = (ligne: LigneDeTerritoire): Territoire => {
  const territoire = TERRITOIRES[ligne['type'] ?? '']?.(ligne);
  assert.ok(territoire, `Territoire inconnu : ${ligne['type']} ${ligne['code']}`);
  return territoire;
};

const territoire = (): Territoire => {
  assert.ok(etat.territoire, 'Aucun territoire choisi');
  return etat.territoire;
};

const demande = (email: string, nom: string, sortie: string): IntegrationRequest =>
  integrationRequestSchema.parse({
    email,
    territoire: { type: 'commune', code: nom, nom },
    vue: 'filtree',
    sortie,
    lien: SITE,
    code: '<cartographie-inclusion-numerique></cartographie-inclusion-numerique>',
    personnalisation: { titre: nom, logoUrl: '' }
  });

const boiteEnMemoire = () => {
  etat.messages = [];
  return prevenirLEquipe({
    envoyerLaDemande: (message) => {
      etat.messages = [...etat.messages, message];
      return Promise.resolve();
    },
    programmerUnEnvoi: () => () => undefined,
    lireLHeure: () => heure('10:00'),
    suivis: new Map()
  });
};

const recevoir = (requete: IntegrationRequest, instant: string) => {
  const decision = receiveRequest(etat.suivi, requete, heure(instant));
  etat.suivi = decision.entry;
  etat.report = decision.dispatch === 'later' ? enHeure(decision.at) : undefined;
};

When('je choisis les territoires :', (territoires: DataTable) => {
  etat.territoires = territoires
    .hashes()
    .map(territoireChoisi)
    .map(({ nom, path, filtre, zoom }) => ({
      nom,
      page: path,
      filtre: `${filtre.type} ${filtre.codes.join(',')}`,
      zoom: String(zoom)
    }));
});

Then('les territoires mènent à :', (territoires: DataTable) => {
  assert.deepStrictEqual(etat.territoires, territoires.hashes());
});

Given("la commune de {string} choisie pour l'intégration", (nom: string) => {
  etat.territoire = territoireChoisi({ type: 'commune', code: '69123', nom });
});

When('je génère le lien de la vue {string}', (vue: Vue) => {
  etat.lien = buildIntegrationUrl({ siteUrl: SITE, territoire: territoire(), vue });
});

When("je génère l'iframe de la vue {string}", (vue: Vue) => {
  etat.attributs = attributs(balise(buildIframeHtml({ siteUrl: SITE, territoire: territoire(), vue }), 'iframe'));
});

When(
  'je génère le web component de la vue {string} en version {string} sous le nom {string}',
  (vue: Vue, version: string, appName: string) => {
    const html = buildWebComponentHtml({ siteUrl: SITE, territoire: territoire(), vue, version, appName });
    etat.attributs = attributs(balise(html, 'cartographie-inclusion-numerique'));
    etat.versions = [...html.matchAll(VERSION_PUBLIEE)].map(([, publiee = '']) => publiee);
  }
);

Then('le lien est {string}', (lien: string) => {
  assert.strictEqual(etat.lien, lien);
});

Then("l'iframe porte :", (attendus: DataTable) => {
  assertMatchesDataTable(attendus)(etat.attributs);
});

Then('le web component porte :', (attendus: DataTable) => {
  assert.deepStrictEqual(etat.attributs, attendus.rowsHash());
});

Then('le web component charge la version {string} de la cartographie', (version: string) => {
  assert.deepStrictEqual(etat.versions, [version, version]);
});

When('je choisis les couleurs principales :', (couleurs: DataTable) => {
  etat.libelles = couleurs.raw().flat().map(contrastColor);
});

Then("le texte s'écrit dans les couleurs :", (couleurs: DataTable) => {
  assert.deepStrictEqual(etat.libelles, couleurs.raw().flat());
});

When('une intégration de {string} est demandée sous les formes :', (nom: string, sorties: DataTable) => {
  etat.libelles = sorties
    .raw()
    .flat()
    .map((sortie) => integrationRequestSubject(demande('jeanne@example.org', nom, sortie)));
});

Then('les objets des messages sont :', (objets: DataTable) => {
  assert.deepStrictEqual(etat.libelles, objets.raw().flat());
});

When(
  "{string} demande deux fois l'intégration de {string} sous forme de {string}",
  async (email: string, nom: string, sortie: string) => {
    const envoyer = boiteEnMemoire();
    await envoyer(demande(email, nom, sortie));
    await envoyer(demande(email, nom, sortie));
  }
);

When(
  "{string} demande l'intégration de {string} puis de {string} sous forme de {string}",
  async (email: string, premier: string, second: string, sortie: string) => {
    const envoyer = boiteEnMemoire();
    await envoyer(demande(email, premier, sortie));
    await envoyer(demande(email, second, sortie));
  }
);

Then(/^l'équipe reçoit (\d+) messages?$/, (nombre: string) => {
  assert.strictEqual(etat.messages.length, Number(nombre));
});

Given(
  "{string} a demandé l'intégration de {string} sous forme de {string} à {int}:{int}",
  (email: string, nom: string, sortie: string, heures: number, minutes: number) => {
    etat.suivi = undefined;
    etat.territoire = territoireChoisi({ type: 'commune', code: '69123', nom });
    etat.envoyee = null;
    recevoir(demande(email, nom, sortie), `${heures}:${String(minutes).padStart(2, '0')}`);
  }
);

When('elle la redemande sous forme de {string} à {int}:{int}', (sortie: string, heures: number, minutes: number) => {
  recevoir(demande('jeanne@example.org', territoire().nom, sortie), `${heures}:${String(minutes).padStart(2, '0')}`);
});

Then("l'envoi est reporté à {int}:{int}", (heures: number, minutes: number) => {
  assert.strictEqual(etat.report, `${heures}:${String(minutes).padStart(2, '0')}`);
});

Then("aucun nouvel envoi n'est prévu", () => {
  assert.strictEqual(etat.report, undefined);
});

When("l'heure de {int}:{int} arrive", (heures: number, minutes: number) => {
  assert.ok(etat.suivi, 'Aucune demande reçue');
  const { entry, request } = flushPending(etat.suivi, heure(`${heures}:${String(minutes).padStart(2, '0')}`));
  etat.suivi = entry;
  etat.envoyee = request;
});

Then("l'équipe est prévenue de la demande sous forme de {string}", (sortie: string) => {
  assert.strictEqual(etat.envoyee?.sortie, sortie);
});

Then("l'équipe n'est prévenue d'aucune nouvelle demande", () => {
  assert.strictEqual(etat.envoyee, null);
});
