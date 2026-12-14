import type { ReactElement } from 'react';
import { render } from 'react-email';

export const courrielEnHtml = (courriel: () => ReactElement) => async () => ({ html: await render(courriel()) });

const corpsDuCourriel = (courriel: Document): HTMLDivElement => {
  const corps = document.createElement('div');
  corps.lang = courriel.documentElement.lang;
  for (const { name, value } of courriel.body.attributes) {
    corps.setAttribute(name, value);
  }
  corps.replaceChildren(...courriel.body.childNodes);
  return corps;
};

const afficher = (racine: ShadowRoot, html: string) => {
  const courriel = new DOMParser().parseFromString(html, 'text/html');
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
