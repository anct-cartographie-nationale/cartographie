import { MotionGlobalConfig } from 'framer-motion';
import { afterEach, expect } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { SANS_REFERENCE } from './sans-reference';

const REFERENCE_ABSENTE = /No existing reference screenshot found/;
const CALME_EN_MS = 100;
const ATTENTE_MAXIMALE_EN_MS = 3000;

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

const noterUneStorySansReference = (meta: object) => (erreur: Error) => {
  if (!REFERENCE_ABSENTE.test(erreur.message)) {
    throw erreur;
  }
  Object.assign(meta, { [SANS_REFERENCE]: true });
};

afterEach(async ({ task }) => {
  if (task.result?.state === 'fail') {
    return;
  }

  await document.fonts.ready;
  await userEvent.unhover(document.body);
  await imagesChargees();
  await pagePrete();
  await afficherLaPageEntiere();
  await expect(page.elementLocator(document.documentElement))
    .toMatchScreenshot({
      screenshotOptions: { animations: 'disabled', caret: 'hide', mask: indicateursDeChargementAnimes() }
    })
    .catch(noterUneStorySansReference(task.meta));
});
