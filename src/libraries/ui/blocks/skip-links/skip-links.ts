export const skipLinksId = 'skip-links';
export const contentId = 'contenu';
export const footerId = 'fr-footer';

export type SkipLink = { label: string; anchor: string };

const contentSkipLink: SkipLink = { label: 'Contenu', anchor: `#${contentId}` };
const footerSkipLink: SkipLink = { label: 'Pied de page', anchor: `#${footerId}` };

export const defaultSkipLinks: SkipLink[] = [contentSkipLink, footerSkipLink];

export const skipLinksWithoutFooter: SkipLink[] = [contentSkipLink];
