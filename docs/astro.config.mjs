import { existsSync } from 'node:fs';
import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import starlightLinksValidator from 'starlight-links-validator';
import starlightOpenAPI, { openAPISidebarGroups } from 'starlight-openapi';

const CONTENU = 'docs/site/src/content/docs';

const groupe = (label, directory, options = {}) =>
  existsSync(`${CONTENU}/${directory}`) ? [{ label, ...options, items: [{ autogenerate: { directory, ...options } }] }] : [];

export default defineConfig({
  ...(process.env.ORIGINE ? { site: process.env.ORIGINE } : {}),
  ...(process.env.BASE ? { base: process.env.BASE } : {}),
  vite: { css: { postcss: {} } },
  integrations: [
    starlight({
      title: 'Cartographie nationale',
      description:
        'Décisions, guides d’intégration, architecture et rapports de la Cartographie nationale des lieux d’inclusion numérique',
      customCss: ['../documentation.css'],
      plugins: [
        starlightOpenAPI([{ base: 'api', label: 'API publique', schema: '../../src/libraries/api-publique/openapi.json' }]),
        starlightLinksValidator({ exclude: ({ link }) => ['/annexes/', '/api/'].some((genere) => link.includes(genere)) })
      ],
      defaultLocale: 'root',
      locales: { root: { label: 'Français', lang: 'fr' } },
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/anct-cartographie-nationale/cartographie'
        }
      ],
      sidebar: [
        ...groupe('Guides d’intégration', 'guides'),
        ...openAPISidebarGroups,
        ...groupe('Décisions', 'decisions'),
        ...groupe('Spécifications', 'specifications', { collapsed: true }),
        ...groupe('Architecture', 'architecture'),
        ...groupe('Exploitation', 'exploitation'),
        { label: 'Rapports', slug: 'rapports' }
      ]
    })
  ]
});
