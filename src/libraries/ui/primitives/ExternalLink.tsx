import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/libraries/utils';
import type { LinkClass } from './Link';

export type ExternalLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'color' | 'href' | 'rel'> &
  LinkClass & {
    href: string;
    icon?: ReactNode;
    iconOnly?: boolean;
  };

export const ExternalLink = ({ className, children, target, icon, iconOnly, color, kind, ...props }: ExternalLinkProps) => (
  <a
    className={cn('link', color !== 'none' && color, kind !== 'none' && kind, className)}
    target={target}
    rel={target === '_blank' ? 'noopener noreferrer' : undefined}
    title={iconOnly && typeof children === 'string' ? children : undefined}
    {...props}
  >
    {icon}
    {!iconOnly && children}
  </a>
);
