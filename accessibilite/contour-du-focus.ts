type Cadre = Pick<DOMRect, 'top' | 'right' | 'bottom' | 'left'>;

type Contour = { readonly cadre: Cadre; readonly porteur: Element };

type Ombres = ReadonlyMap<Element, string>;

const PSEUDO_ELEMENTS = [undefined, '::before', '::after'] as const;
const EPAISSEUR_MINIMALE = 1;
const TOLERANCE = 0.5;
const DEFILANT = /auto|scroll/;
const OMBRES = /,(?![^(]*\))/;
const TRANSPARENT = /transparent|rgba\([^)]*, 0\)|\/ 0\)/;
const LONGUEURS = /-?[\d.]+(?=px)/g;

const parentDe = (element: Element): Element | null => {
  const racine = element.getRootNode();
  return element.parentElement ?? (racine instanceof ShadowRoot ? racine.host : null);
};

const ancetres = (element: Element): readonly Element[] => {
  const parent = parentDe(element);
  return parent === null || parent === document.body ? [] : [parent, ...ancetres(parent)];
};

const blocPositionne = (element: Element): Element =>
  getComputedStyle(element).position === 'static'
    ? (ancetres(element).find((ancetre) => getComputedStyle(ancetre).position !== 'static') ?? element)
    : element;

const cadreDe = (element: Element, pseudoElement: (typeof PSEUDO_ELEMENTS)[number], position: string): DOMRect =>
  (pseudoElement !== undefined && position === 'absolute' ? blocPositionne(element) : element).getBoundingClientRect();

const margeDeLOutline = ({ outlineStyle, outlineWidth, outlineOffset, outlineColor }: CSSStyleDeclaration): number[] => {
  const epaisseur = Number.parseFloat(outlineWidth);
  return outlineStyle === 'none' || epaisseur < EPAISSEUR_MINIMALE || TRANSPARENT.test(outlineColor)
    ? []
    : [epaisseur + Number.parseFloat(outlineOffset)];
};

const margeDUneOmbre = (ombre: string): number[] => {
  const [x = 0, y = 0, flou = 0, etendue = 0] = (ombre.match(LONGUEURS) ?? []).map(Number);
  const marge = ombre.includes('inset') ? 0 : flou + etendue;
  return TRANSPARENT.test(ombre) || [x, y, flou, etendue].every((longueur) => longueur === 0) ? [] : [marge];
};

const margesDeLOmbre = (ombre: string, auRepos: string | undefined): number[] =>
  ombre === 'none' || auRepos === undefined || ombre === auRepos ? [] : ombre.split(OMBRES).flatMap(margeDUneOmbre);

const elargir = ({ top, right, bottom, left }: DOMRect, marge: number): Cadre => ({
  top: top - marge,
  right: right + marge,
  bottom: bottom + marge,
  left: left - marge
});

const contoursDe =
  (ombresAuRepos: Ombres) =>
  (porteur: Element): readonly Contour[] =>
    PSEUDO_ELEMENTS.flatMap((pseudoElement) => {
      const style = getComputedStyle(porteur, pseudoElement);
      const marges = [
        ...margeDeLOutline(style),
        ...(pseudoElement === undefined ? margesDeLOmbre(style.boxShadow, ombresAuRepos.get(porteur)) : [])
      ];
      return marges.map((marge) => ({ porteur, cadre: elargir(cadreDe(porteur, pseudoElement, style.position), marge) }));
    });

const etiquettesDe = (element: Element): readonly Element[] =>
  element instanceof HTMLInputElement ? [...(element.labels ?? [])] : [];

const defile = (element: Element): boolean => {
  const { overflowX, overflowY } = getComputedStyle(element);
  return (
    (DEFILANT.test(overflowX) && element.scrollWidth > element.clientWidth) ||
    (DEFILANT.test(overflowY) && element.scrollHeight > element.clientHeight)
  );
};

const jusquAuDefilement = (parents: readonly Element[]): readonly Element[] => {
  const rang = parents.findIndex(defile);
  return rang === -1 ? parents : parents.slice(0, rang + 1);
};

const rogne =
  ({ top, right, bottom, left }: Cadre) =>
  (ancetre: Element): boolean => {
    const { overflowX, overflowY } = getComputedStyle(ancetre);
    const cadre = ancetre.getBoundingClientRect();
    const debutX = cadre.left + ancetre.clientLeft - ancetre.scrollLeft;
    const debutY = cadre.top + ancetre.clientTop - ancetre.scrollTop;
    return (
      (overflowX !== 'visible' &&
        (left < debutX - TOLERANCE || right > debutX + Math.max(ancetre.scrollWidth, ancetre.clientWidth) + TOLERANCE)) ||
      (overflowY !== 'visible' &&
        (top < debutY - TOLERANCE || bottom > debutY + Math.max(ancetre.scrollHeight, ancetre.clientHeight) + TOLERANCE))
    );
  };

export const ombresAuRepos = (elements: readonly Element[]): Ombres =>
  new Map(elements.map((element) => [element, getComputedStyle(element).boxShadow]));

export const defautDuContour =
  (ombres: Ombres) =>
  (element: Element): string | undefined => {
    const porteurs = [element, ...etiquettesDe(element), parentDe(element)].filter((porteur) => porteur !== null);
    const contours = porteurs.flatMap(contoursDe(ombres));
    if (contours.length === 0) {
      return 'sans contour de focus';
    }
    const cadreDeLElement = element.getBoundingClientRect();
    const coupeSeul = (cadre: Cadre, porteur: Element) =>
      jusquAuDefilement(ancetres(porteur)).some((ancetre) => rogne(cadre)(ancetre) && !rogne(cadreDeLElement)(ancetre));
    return contours.every(({ cadre, porteur }) => coupeSeul(cadre, porteur)) ? 'avec un contour de focus coupé' : undefined;
  };
