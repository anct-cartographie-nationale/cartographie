'use client';

import {
  TooltipArrow,
  TooltipContent,
  TooltipPortal,
  TooltipProvider,
  Tooltip as TooltipRoot,
  TooltipTrigger
} from '@radix-ui/react-tooltip';
import { type MouseEvent, type ReactNode, useState } from 'react';

const OPEN_DELAY_MS = 200;

export const Tooltip = ({ content, children }: { content: ReactNode; children: ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);

  const openOnTap = (event: MouseEvent) => {
    event.preventDefault();
    setIsOpen(true);
  };

  return (
    <TooltipProvider delayDuration={OPEN_DELAY_MS}>
      <TooltipRoot open={isOpen} onOpenChange={setIsOpen}>
        <TooltipTrigger asChild={true} onClick={openOnTap}>
          {children}
        </TooltipTrigger>
        <TooltipPortal>
          <TooltipContent
            side='bottom'
            align='start'
            sideOffset={6}
            collisionPadding={8}
            className='z-50 max-w-72 rounded bg-black p-3 text-sm text-white'
          >
            {content}
            <TooltipArrow />
          </TooltipContent>
        </TooltipPortal>
      </TooltipRoot>
    </TooltipProvider>
  );
};
