export type PageDuSite = {
  readonly chemin: string;
  readonly titre: string;
};

type RegionDuSite = {
  readonly nom: string;
  readonly slug: string;
  readonly departements: readonly string[];
};

type DepartementDuSite = {
  readonly code: string;
  readonly nom: string;
  readonly slug: string;
};

type Site = {
  readonly pages: readonly PageDuSite[];
  readonly regions: readonly RegionDuSite[];
  readonly departements: readonly DepartementDuSite[];
};

export type EntreeDuPlan = PageDuSite & {
  readonly sousPages: readonly EntreeDuPlan[];
};

export type Rubrique = 'Recherche' | 'Territoires' | 'Informations';

export type RubriqueDuPlan = {
  readonly rubrique: Rubrique;
  readonly pages: readonly EntreeDuPlan[];
};

const CHEMINS_DE_RECHERCHE: readonly string[] = ['/', '/lieux'];

const estUneRecherche = ({ chemin }: PageDuSite): boolean => CHEMINS_DE_RECHERCHE.includes(chemin);

const sansSousPage = (page: PageDuSite): EntreeDuPlan => ({ ...page, sousPages: [] });

const entreeDeLaRegion =
  (departements: readonly DepartementDuSite[]) =>
  (region: RegionDuSite): EntreeDuPlan => ({
    chemin: `/${region.slug}`,
    titre: region.nom,
    sousPages: departements
      .filter(({ code }) => region.departements.includes(code))
      .map(({ nom, slug }) => sansSousPage({ chemin: `/${region.slug}/${slug}`, titre: nom }))
  });

export const planDuSite = ({ pages, regions, departements }: Site): readonly RubriqueDuPlan[] => [
  { rubrique: 'Recherche', pages: pages.filter(estUneRecherche).map(sansSousPage) },
  { rubrique: 'Territoires', pages: regions.map(entreeDeLaRegion(departements)) },
  { rubrique: 'Informations', pages: pages.filter((page) => !estUneRecherche(page)).map(sansSousPage) }
];

const cheminsDesEntrees = (entrees: readonly EntreeDuPlan[]): readonly string[] =>
  entrees.flatMap(({ chemin, sousPages }) => [chemin, ...cheminsDesEntrees(sousPages)]);

export const cheminsAReferencer = (plan: readonly RubriqueDuPlan[]): readonly string[] =>
  plan.flatMap(({ rubrique, pages }) =>
    rubrique === 'Territoires'
      ? cheminsDesEntrees(pages).flatMap((chemin) => [chemin, `${chemin}/lieux`])
      : cheminsDesEntrees(pages)
  );
