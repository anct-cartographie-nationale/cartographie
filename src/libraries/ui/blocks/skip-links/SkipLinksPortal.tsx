'use client';

import { createPortal } from 'react-dom';
import { useClientSnapshot } from '@/libraries/utils';
import { SkipLinks } from './SkipLinks';
import { defaultSkipLinks, skipLinksId } from './skip-links';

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
