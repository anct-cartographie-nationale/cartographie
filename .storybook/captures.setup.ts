import { MotionGlobalConfig } from 'framer-motion';
import { afterEach, expect } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { signaler } from './captures-signalees';
import { estUnEcartVisuel } from './ecart-visuel';

const REFERENCE_ABSENTE = /No existing reference screenshot found/;
const CALME_EN_MS = 100;
const ATTENTE_MAXIMALE_EN_MS = 3000;
const PETIT_ECRAN = { largeur: 320, hauteur: 640 };
const PAGES_ENTETE_PIED_DE_PAGE_ET_APPLICATION = /(Page|\/Navbar\.slot|\/Footer|\/web-components\/app)\.stories\.tsx$/;

MotionGlobalConfig.skipAnimations = true;

const pause = (duree: number) => new Promise<void>((resolve) => setTimeout(resolve, duree));

const prochainChangement = () => {
  const { promise, resolve } = Promise.withResolvers<'change'>();
  const observateur = new MutationObserver(() => resolve('change'));
  observateur.observe(document.documentElement, { attributes: true, characterData: true, childList: true, subtree: true });
  return { promise, arreter: () => observateur.disconnect() };
};

const pageCalme = async (echeance: number): Promise<void> => {
  const changement = prochainChangement();
  const issue = await Promise.race([pause(CALME_EN_MS), changement.promise]);
  changement.arreter();
  if (issue === 'change' && performance.now() < echeance) {
    await pageCalme(echeance);
  }
};

const imagesAffichees = (racine: Document | ShadowRoot): HTMLImageElement[] => [
  ...racine.querySelectorAll('img'),
  ...[...racine.querySelectorAll('*')].flatMap(({ shadowRoot }) => (shadowRoot ? imagesAffichees(shadowRoot) : []))
];

const imagesChargees = () =>
  Promise.race([Promise.allSettled(imagesAffichees(document).map((image) => image.decode())), pause(ATTENTE_MAXIMALE_EN_MS)]);

const pagePrete = () => pageCalme(performance.now() + ATTENTE_MAXIMALE_EN_MS);

const afficherLaPageEntiere = async (): Promise<void> => {
  const hauteur = document.documentElement.scrollHeight;
  if (hauteur <= window.innerHeight) {
    return;
  }
  await page.viewport(window.innerWidth, hauteur);
  await imagesChargees();
  await pagePrete();
};

const indicateursDeChargementAnimes = (): Element[] => [...document.querySelectorAll('.loading')];

type Capture = { readonly story: object; readonly precision: string; readonly nom?: string };

const signalerLaCapture =
  ({ story, precision }: Capture) =>
  (erreur: Error): readonly Error[] => {
    if (REFERENCE_ABSENTE.test(erreur.message)) {
      signaler(story, 'sansReference', precision);
      return [];
    }
    if (estUnEcartVisuel(erreur)) {
      signaler(story, 'ecarts', precision);
    }
    return [erreur];
  };

const comparer = async (capture: Capture): Promise<readonly Error[]> => {
  await imagesChargees();
  await pagePrete();
  await afficherLaPageEntiere();
  return expect(page.elementLocator(document.documentElement))
    .toMatchScreenshot(capture.nom, {
      screenshotOptions: { animations: 'disabled', caret: 'hide', mask: indicateursDeChargementAnimes() }
    })
    .then(() => [], signalerLaCapture(capture));
};

const comparerSurPetitEcran = async (capture: Capture): Promise<readonly Error[]> => {
  const { innerWidth, innerHeight } = window;
  await page.viewport(PETIT_ECRAN.largeur, PETIT_ECRAN.hauteur);
  const erreurs = await comparer(capture);
  await page.viewport(innerWidth, innerHeight);
  await pagePrete();
  return erreurs;
};

afterEach(async ({ task }) => {
  if (task.result?.state === 'fail') {
    return;
  }

  await document.fonts.ready;
  await userEvent.unhover(document.body);

  const largeur = `${PETIT_ECRAN.largeur} px`;
  const erreurs = [
    ...(await comparer({ story: task.meta, precision: '' })),
    ...(PAGES_ENTETE_PIED_DE_PAGE_ET_APPLICATION.test(task.file.name)
      ? await comparerSurPetitEcran({ story: task.meta, precision: ` (${largeur})`, nom: `${task.name} ${largeur}` })
      : [])
  ];
  if (erreurs.length > 0) {
    throw new AggregateError(erreurs, 'Captures');
  }
});
