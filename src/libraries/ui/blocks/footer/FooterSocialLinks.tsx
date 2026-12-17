import { ExternalLink, type ExternalLinkProps } from '@/libraries/ui/primitives/ExternalLink';

export type FooterSocialLink = {
  key: string;
  linkProps: ExternalLinkProps;
};

export const FooterSocialLinks = ({ links }: { links: FooterSocialLink[] }) =>
  links.length > 0 && (
    <nav className='m-auto grid-flow-col gap-4 md:m-0 md:place-self-center md:justify-self-end' aria-label='Social Media Links'>
      {links.map(({ key, linkProps }) => (
        <ExternalLink key={key} kind='link-hover' {...linkProps} iconOnly target='_blank' />
      ))}
    </nav>
  );
