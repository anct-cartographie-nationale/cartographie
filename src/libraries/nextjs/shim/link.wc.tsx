'use client';

import { Link as TanStackLink } from '@tanstack/react-router';
import { type LinkProps, toTanStackLinkProps } from '../to-tanstack-link-props';

export type { LinkProps };

export const Link = ({ children, ...props }: LinkProps) => (
  <TanStackLink {...toTanStackLinkProps(props)}>{children}</TanStackLink>
);
