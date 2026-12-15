'use client';

import { Link as TanStackLink } from '@tanstack/react-router';
import { type LinkProps, toTanStackLinkProps } from '../to-tanstack-link-props';

export type { LinkProps } from '../to-tanstack-link-props';

export const Link = ({ children, ...props }: LinkProps) => (
  <TanStackLink {...toTanStackLinkProps(props)}>{children}</TanStackLink>
);
