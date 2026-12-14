import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { splitHref } from './split-href';

export type LinkProps = {
  href: string;
  scroll?: boolean;
  prefetch?: boolean | 'auto' | null;
  children?: ReactNode;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>;

export const toTanStackLinkProps = ({ href, scroll: _scroll, prefetch: _prefetch, target, ...props }: LinkProps) => ({
  ...splitHref(href),
  ...(target == null ? {} : { target }),
  ...props
});
