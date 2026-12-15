import { Breadcrumbs as ArckitBreadcrumbs, type BreadcrumbsProps } from '@arckit/daisyui/blocks';
import type { ReactNode } from 'react';
import { Link } from '@/libraries/nextjs/shim';

const renderInternalLink = (props: { href: string; children: ReactNode; className?: string; title?: string }) => (
  <Link prefetch={false} {...props} />
);

export const Breadcrumbs = (props: Omit<BreadcrumbsProps, 'renderLink'>) => (
  <ArckitBreadcrumbs {...props} renderLink={renderInternalLink} />
);
