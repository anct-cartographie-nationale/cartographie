export const skipLinksId = 'skip-links';
export const contentId = 'contenu';
export const footerId = 'fr-footer';

const contentSkipLink = { label: 'Contenu', anchor: `#${contentId}` };
const footerSkipLink = { label: 'Pied de page', anchor: `#${footerId}` };

export const defaultSkipLinks = [contentSkipLink, footerSkipLink];
