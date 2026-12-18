'use client';

import { createContext, type PropsWithChildren, use } from 'react';
import { createPortal } from 'react-dom';
import { useClientSnapshot } from '@/libraries/utils';
import { SkipLinks } from './SkipLinks';
import { defaultSkipLinks, type SkipLink, skipLinksId } from './skip-links';

const SkipLinksDeLaPage = createContext<SkipLink[]>(defaultSkipLinks);

export const SkipLinksProvider = ({ links, children }: PropsWithChildren<{ links: SkipLink[] }>) => (
  <SkipLinksDeLaPage value={links}>{children}</SkipLinksDeLaPage>
);

export const SkipLinksPortal = ({ links, elementId = skipLinksId }: { links?: SkipLink[]; elementId?: string }) => {
  const linksDeLaPage = use(SkipLinksDeLaPage);
  const emplacement = useClientSnapshot(() => document.getElementById(elementId) ?? document.body);

  return emplacement ? createPortal(<SkipLinks links={links ?? linksDeLaPage} />, emplacement) : null;
};
