'use client';

import type { ComponentProps, ReactNode } from 'react';
import { Link } from '@/libraries/ui/primitives';
import { cn } from '@/libraries/utils';
import { useLieuHighlight } from '../../../../ui/hooks/use-lieu-highlight';
import { LieuCard } from './LieuCard';

type LieuListLinkProps = {
  id: string;
  href: string;
  lieu: Omit<ComponentProps<typeof LieuCard>, 'size' | 'className' | 'maintenant'>;
  size: 'md' | 'lg';
  maintenant: Date;
};

export const LieuListLink = ({ id, href, lieu, size, maintenant }: LieuListLinkProps): ReactNode => {
  const { isHighlighted, handlers } = useLieuHighlight(id);

  return (
    <Link className='no-underline' href={href} prefetch={false} scroll={false} {...handlers}>
      <LieuCard
        className={cn('hover:bg-base-300 h-full', isHighlighted && 'bg-base-300 ring-2 ring-primary')}
        {...lieu}
        size={size}
        maintenant={maintenant}
      />
    </Link>
  );
};
