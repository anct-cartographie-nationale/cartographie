export const defautsDeBalisage = (): string[] => {
  const longueurDeLaDescription = 160;
  const porteursDeSens = [
    'p, li, dt, dd, h1, h2, h3, h4, h5, h6',
    'td, th, caption, label, legend, figcaption, blockquote, pre, address',
    'a, button, summary, option, textarea, output, [contenteditable="true"]',
    '[role="heading"], [role="tab"], [role="option"], [role="status"], [role="alert"], [role="tooltip"]'
  ].join(', ');
  const horsLecture = 'svg, script, style, noscript, [aria-hidden="true"]';
  const sourcesDeMapLibre = '.maplibregl-ctrl-attrib';
  const deMiseEnPage = '[role="presentation"], [role="none"]';

  const elementsDe = (racine: ParentNode): Element[] =>
    [...racine.querySelectorAll('*')].flatMap((element) =>
      element.shadowRoot ? [element, ...elementsDe(element.shadowRoot)] : [element]
    );

  const decrire = (element: Element): string => element.outerHTML.replaceAll(/\s+/g, ' ').slice(0, longueurDeLaDescription);

  const texteDirect = ({ childNodes }: Element): string =>
    [...childNodes]
      .filter(({ nodeType }) => nodeType === Node.TEXT_NODE)
      .map(({ textContent }) => textContent ?? '')
      .join('');

  const estNomme = (tableau: Element): boolean =>
    tableau.matches('[aria-label]:not([aria-label=""]), [aria-labelledby]') ||
    (tableau.querySelector('caption')?.textContent ?? '').trim() !== '';

  const lus = elementsDe(document.body).filter(
    (element) =>
      element.closest(`${horsLecture}, ${sourcesDeMapLibre}`) === null && element.checkVisibility({ visibilityProperty: true })
  );

  return [
    ...lus
      .filter((element) => texteDirect(element).match(/[\p{L}\p{N}]{2}/gu) !== null && element.closest(porteursDeSens) === null)
      .map((element) => `texte sans paragraphe, liste ni titre : ${decrire(element)}`),
    ...lus
      .filter((element) => element.matches(`table:not(${deMiseEnPage})`) && !estNomme(element))
      .map((tableau) => `tableau sans nom : ${decrire(tableau)}`),
    ...lus
      .filter((element) => element.matches('th:not([scope])'))
      .map((enTete) => `en-tête de tableau sans scope : ${decrire(enTete)}`)
  ];
};
