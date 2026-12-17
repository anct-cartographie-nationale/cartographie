const PAGES_HORS_DU_PLAN = ['/autour'];

const TITRES_PARTICULIERS = new Map([['/', 'Carte de France']]);

const GROUPE_DE_ROUTES = /^\(.*\)$/;
const TITRE_COMPOSE = /title:\s*appPageTitle\([^)]*\)\(([^)]*)\)/;
const TITRE_ECRIT = /title:\s*(['"])((?:(?!\1).)*)\1/;
const TEXTES = /(['"])((?:(?!\1).)*)\1/g;

const cheminDeLaPage = (fichier) =>
  `/${fichier
    .split('/')
    .slice(0, -1)
    .filter((segment) => !GROUPE_DE_ROUTES.test(segment))
    .join('/')}`;

const titreCompose = (source) => {
  const textes = source.match(TITRE_COMPOSE)?.[1];
  return textes && [...textes.matchAll(TEXTES)].map(([, , texte]) => texte).join(' - ');
};

const titreEcrit = (source) => source.match(TITRE_ECRIT)?.[2]?.split(' | ')[0];

const titreDeLaPage = (chemin, source) => TITRES_PARTICULIERS.get(chemin) ?? titreCompose(source) ?? titreEcrit(source);

export const pagesDuSite = (fichiers) => {
  const pages = fichiers
    .map(({ fichier, source }) => ({ chemin: cheminDeLaPage(fichier), source }))
    .filter(({ chemin }) => !(chemin.includes('[') || PAGES_HORS_DU_PLAN.includes(chemin)))
    .map(({ chemin, source }) => ({ chemin, titre: titreDeLaPage(chemin, source) }))
    .toSorted((a, b) => a.chemin.localeCompare(b.chemin));

  const sansTitre = pages.filter(({ titre }) => !titre).map(({ chemin }) => chemin);

  if (sansTitre.length > 0) {
    throw new Error(`Titre introuvable pour le plan du site : ${sansTitre.join(', ')}`);
  }

  return pages;
};
