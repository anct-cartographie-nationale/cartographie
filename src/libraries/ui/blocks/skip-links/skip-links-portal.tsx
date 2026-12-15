'use client';

import { createPortal } from 'react-dom';
import { useClientSnapshot } from '@/libraries/utils';
import { defaultSkipLinks, skipLinksId } from './skip-links';
import { SkipLinks } from './skip-links-nav';

export const SkipLinksPortal = ({
  links = defaultSkipLinks,
  elementId = skipLinksId
}: {
  links?: { label: string; anchor: string }[];
  elementId?: string;
}) => {
  const emplacement = useClientSnapshot(() => document.getElementById(elementId) ?? document.body);

  return emplacement ? createPortal(<SkipLinks links={links} />, emplacement) : null;
};
