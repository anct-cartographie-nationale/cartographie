import axe from 'axe-core';
import { commands, page, userEvent } from 'vitest/browser';
import { defautsDeBalisage } from '../accessibilite/balisage';
import { defautDuContour, ombresAuRepos } from '../accessibilite/contour-du-focus';
import { apresChaqueStory } from './apres-chaque-story';
import type { Theme } from './theme-du-systeme';

const LARGEUR_REDUITE = 320;
const TEXTE_ESPACE =
  '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }';
const ATTENTE_MAXIMALE_EN_MS = 1000;
const ARRETS_MAXIMUM = 150;
const RESPONSABLES_MAXIMUM = 3;
const MASQUE = /hidden|clip/;
const DEFILANT = /auto|scroll/;
const ESPACES = /\s+/g;
const LONGUEUR_DE_LA_DESCRIPTION = 200;
const COURRIEL = '.email.stories.tsx';

const { choisirLeThemeDuSysteme } = commands as typeof commands & {
  choisirLeThemeDuSysteme: (theme: Theme) => Promise<void>;
};

const pause = (duree: number) => new Promise<void>((resolve) => setTimeout(resolve, duree));

const imageSuivante = () => new Promise((resolve) => requestAnimationFrame(resolve));

const seTermine = ({ effect }: Animation) => effect?.getComputedTiming().iterations !== Number.POSITIVE_INFINITY;

const animationsFinies = () =>
  Promise.race([
    Promise.allSettled(
      document
        .getAnimations()
        .filter(seTermine)
        .map(({ finished }) => finished)
    ),
    pause(ATTENTE_MAXIMALE_EN_MS)
  ]);

const miseEnPageFinie = async () => {
  await imageSuivante();
  await imageSuivante();
  await animationsFinies();
};

const elementsDe = (racine: ParentNode): readonly Element[] =>
  [...racine.querySelectorAll('*')].flatMap((element) =>
    element.shadowRoot ? [element, ...elementsDe(element.shadowRoot)] : [element]
  );

const elementsAffiches = () => elementsDe(document.body);

const decrire = (element: Element) => element.outerHTML.replaceAll(ESPACES, ' ').slice(0, LONGUEUR_DE_LA_DESCRIPTION);

const avecLeTexteEspace = async (verifier: () => readonly string[]): Promise<readonly string[]> => {
  const racines = [document.head, ...elementsAffiches().flatMap(({ shadowRoot }) => shadowRoot ?? [])];
  const styles = racines.map((racine) => {
    const style = document.createElement('style');
    style.textContent = TEXTE_ESPACE;
    racine.append(style);
    return style;
  });
  await miseEnPageFinie();
  const defauts = verifier();
  for (const style of styles) {
    style.remove();
  }
  return defauts;
};

const memoriserLeTheme = (theme: string | null) =>
  window.dispatchEvent(new StorageEvent('storage', { key: 'theme', newValue: theme }));

const contrastesEnThemeSombre = async (): Promise<readonly string[]> => {
  await choisirLeThemeDuSysteme('dark');
  memoriserLeTheme('system');
  await miseEnPageFinie();
  const { violations } = await axe.run(document.body, { runOnly: ['color-contrast'] });
  await choisirLeThemeDuSysteme('light');
  memoriserLeTheme(null);
  await miseEnPageFinie();

  return violations
    .flatMap(({ nodes }) => nodes)
    .map(({ html, any }) => `contraste insuffisant en thème sombre : ${html} ${any[0]?.message ?? ''}`);
};

const depasse = (element: Element) => {
  const { width, left, right } = element.getBoundingClientRect();
  const contenuVisible = getComputedStyle(element).overflowX === 'visible' ? left + element.scrollWidth : right;
  return width > 1 && Math.max(right, contenuVisible) > LARGEUR_REDUITE + 1;
};

const sansDescendantParmi = (element: Element, _: number, elements: readonly Element[]) =>
  !elements.some((autre) => autre !== element && element.contains(autre));

const defileEnLargeur = (element: Element) =>
  DEFILANT.test(getComputedStyle(element).overflowX) && element.scrollWidth > element.clientWidth + 1;

const debordements = (condition: string): readonly string[] => {
  const largeur = document.documentElement.scrollWidth;
  const responsables = [
    ...(largeur > LARGEUR_REDUITE + 1
      ? elementsAffiches().filter(depasse).filter(sansDescendantParmi).slice(0, RESPONSABLES_MAXIMUM)
      : []),
    ...elementsAffiches().filter(defileEnLargeur)
  ];

  return responsables.map((element) => `déborde à ${LARGEUR_REDUITE} px${condition} (${largeur} px) : ${decrire(element)}`);
};

const debordementsSurPetitEcran = async (fichier: string): Promise<readonly string[]> => {
  const { innerWidth, innerHeight } = window;
  await page.viewport(LARGEUR_REDUITE, innerHeight);
  await miseEnPageFinie();
  const enTexteNormal = debordements('');
  const defauts =
    enTexteNormal.length > 0 || fichier.endsWith(COURRIEL)
      ? enTexteNormal
      : await avecLeTexteEspace(() => debordements(' avec un texte espacé'));
  await page.viewport(innerWidth, innerHeight);
  await miseEnPageFinie();
  return defauts;
};

const coupe = (element: Element) => {
  const { overflowX, overflowY, visibility } = getComputedStyle(element);
  return (
    visibility !== 'hidden' &&
    element.clientWidth > 2 &&
    element.textContent?.trim() !== '' &&
    element.closest('svg, .sr-only, [aria-hidden="true"]') === null &&
    ((MASQUE.test(overflowX) && element.scrollWidth > element.clientWidth + 2) ||
      (MASQUE.test(overflowY) && element.scrollHeight > element.clientHeight + 2))
  );
};

const coupuresDuTexteEspace = (): Promise<readonly string[]> => {
  const dejaCoupes = new Set(elementsAffiches().filter(coupe));
  return avecLeTexteEspace(() =>
    elementsAffiches()
      .filter((element) => coupe(element) && !dejaCoupes.has(element))
      .map((element) => `texte coupé quand son espacement augmente : ${decrire(element)}`)
  );
};

const elementActif = (racine: Document | ShadowRoot = document): Element | null =>
  racine.activeElement?.shadowRoot?.activeElement ? elementActif(racine.activeElement.shadowRoot) : racine.activeElement;

type Arret = { readonly element: Element; readonly defautDuContour: string | undefined };

const arretsDeTabulation = async (
  contourEnDefaut: (element: Element) => string | undefined,
  parcourus: readonly Arret[] = []
): Promise<readonly Arret[]> => {
  await userEvent.tab();
  const actif = elementActif();
  const boucle = actif !== parcourus.at(-1)?.element && parcourus.some(({ element }) => element === actif);

  return actif === null || actif === document.body || boucle || parcourus.length >= ARRETS_MAXIMUM
    ? parcourus
    : arretsDeTabulation(contourEnDefaut, [...parcourus, { element: actif, defautDuContour: contourEnDefaut(actif) }]);
};

const estUneZoneDefilante = (element: Element) => {
  const { overflowX, overflowY } = getComputedStyle(element);
  return !element.hasAttribute('tabindex') && (DEFILANT.test(overflowX) || DEFILANT.test(overflowY));
};

const sansNomOuSansRole = (element: Element) =>
  axe.commons.text.accessibleText(element) === '' ||
  (axe.commons.aria.getRoleType(element) === null && !element.matches('iframe'));

const quitterLElementActif = () => {
  const actif = elementActif();
  if (actif instanceof HTMLElement && actif.closest('[role="dialog"]') === null) {
    actif.blur();
  }
};

const arretsEnDefaut = async (): Promise<readonly string[]> => {
  quitterLElementActif();
  const arrets = (await arretsDeTabulation(defautDuContour(ombresAuRepos(elementsAffiches())))).filter(
    ({ element }) => element.isConnected && !estUneZoneDefilante(element)
  );
  axe.setup(document.body);
  const defauts = arrets.flatMap(({ element, defautDuContour: contour }) => [
    ...(sansNomOuSansRole(element) ? [`arrêt de tabulation sans nom ou sans rôle : ${decrire(element)}`] : []),
    ...(contour === undefined ? [] : [`arrêt de tabulation ${contour} : ${decrire(element)}`])
  ]);
  axe.teardown();
  return [...new Set(defauts)];
};

apresChaqueStory(async ({ file }) => {
  const defauts = [
    ...defautsDeBalisage(),
    ...(await contrastesEnThemeSombre()),
    ...(await debordementsSurPetitEcran(file.name)),
    ...(await coupuresDuTexteEspace()),
    ...(await arretsEnDefaut())
  ];
  if (defauts.length > 0) {
    throw new Error(`Accessibilité\n${defauts.join('\n')}`);
  }
});
