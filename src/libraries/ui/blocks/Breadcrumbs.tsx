import { Breadcrumbs as ArckitBreadcrumbs, type BreadcrumbsProps } from '@arckit/daisyui/blocks';
import type { ReactNode } from 'react';
import { Link } from '@/libraries/nextjs/shim';
import { cn } from '@/libraries/utils';

const renderInternalLink = (props: { href: string; children: ReactNode; className?: string; title?: string }) => (
  <Link prefetch={false} scroll={false} {...props} />
);

export const Breadcrumbs = ({ className, ...props }: Omit<BreadcrumbsProps, 'renderLink'>) => (
  <ArckitBreadcrumbs {...props} className={cn('[&_ul]:flex-wrap', className)} renderLink={renderInternalLink} />
);
