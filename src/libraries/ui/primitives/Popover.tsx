'use client';

import type { ButtonClass } from '@arckit/daisyui/primitives';
import { Content, Portal, Root, Trigger } from '@radix-ui/react-popover';
import { type ReactNode, type RefObject, Suspense, useEffect, useRef } from 'react';
import { cn } from '@/libraries/utils';

const CHAMP = 'input, select, textarea, button, [href], [tabindex]:not([tabindex="-1"])';

type PopoverProps = ButtonClass & {
  label: string;
  className?: string;
  contentClassName?: string;
  trigger: ReactNode;
  children: ReactNode;
  onClose?: () => void;
};

const PremierChampAuFocus = ({ contenu }: { contenu: RefObject<HTMLDivElement | null> }) => {
  useEffect(() => {
    if (contenu.current != null && document.activeElement === contenu.current) {
      contenu.current.querySelector<HTMLElement>(CHAMP)?.focus();
    }
  }, [contenu]);

  return null;
};

export const Popover = ({
  label,
  className,
  color,
  kind,
  behavior,
  scale,
  modifier,
  contentClassName = 'menu',
  trigger,
  children,
  onClose
}: PopoverProps) => {
  const contenu = useRef<HTMLDivElement>(null);

  return (
    <Root onOpenChange={(open) => open || onClose?.()}>
      <Trigger className={cn('btn m-1', color, kind, behavior, scale, modifier, className)}>{trigger}</Trigger>
      <Portal>
        <Content
          ref={contenu}
          aria-label={label}
          className={cn('dropdown-content bg-base-100 rounded-box z-1 shadow-xl', contentClassName)}
        >
          <Suspense>
            {children}
            <PremierChampAuFocus contenu={contenu} />
          </Suspense>
        </Content>
      </Portal>
    </Root>
  );
};
