const corpsDuCourriel = (courriel: Document): HTMLDivElement => {
  const corps = document.createElement('div');
  corps.lang = courriel.documentElement.lang;
  for (const { name, value } of courriel.body.attributes) {
    corps.setAttribute(name, value);
  }
  corps.replaceChildren(...courriel.body.childNodes);
  return corps;
};

const servirLesImagesEnLocal = (courriel: Document) => {
  for (const image of courriel.images) {
    image.setAttribute('src', new URL(image.src).pathname.slice(1));
  }
};

const afficher = (racine: ShadowRoot, html: string) => {
  const courriel = new DOMParser().parseFromString(html, 'text/html');
  servirLesImagesEnLocal(courriel);
  racine.replaceChildren(...courriel.head.querySelectorAll('style'), corpsDuCourriel(courriel));
};

export const ApercuDuCourriel = ({ html }: { html: string }) => (
  <div
    ref={(hote) => {
      if (hote) {
        afficher(hote.shadowRoot ?? hote.attachShadow({ mode: 'open' }), html);
      }
    }}
  />
);
