import type { Color } from '@arckit/daisyui/primitives';
import type { HTMLAttributes } from 'react';
import { Link as NextLink, type LinkProps as NextLinkProps } from '@/libraries/nextjs/shim';
import { cn } from '@/libraries/utils';

export type LinkClass<Prefix extends `${string}link` = 'link'> = {
  color?: `${Prefix}-${Color}` | 'none';
  kind?: `${Prefix}-${'hover'}` | 'none';
};

export type LinkProps = NextLinkProps & LinkClass & HTMLAttributes<HTMLAnchorElement>;

export const Link = ({ className, color, kind, ...props }: LinkProps) => (
  <NextLink className={cn('link', color !== 'none' && color, kind !== 'none' && kind, className)} {...props} />
);
