import { ExternalLink } from '@/libraries/ui/primitives';
import { IntegrationGenerator } from '../components/IntegrationGenerator';

type IntegrerPageProps = {
  siteUrl: string;
  version: string;
  contactEmail: string;
};

export const IntegrerPage = ({ siteUrl, version, contactEmail }: IntegrerPageProps) => (
  <div className='flex flex-col gap-8'>
    <header className='flex flex-col gap-3'>
      <h1 className='text-3xl font-bold'>Intégrer la cartographie sur vos supports</h1>
      <p>
        Choisissez votre territoire et obtenez immédiatement un lien vers une vue de la cartographie centrée sur vos lieux, à
        partager sur votre site, dans une signature e-mail ou un document. Vous pouvez aussi récupérer le code pour afficher la
        carte directement dans une page de votre site, à vos couleurs, ou un QR code pour vos supports imprimés.
      </p>
    </header>
    <IntegrationGenerator siteUrl={siteUrl} version={version} />
    <aside className='rounded-box border border-base-300 bg-base-200 p-6'>
      <p className='font-bold mb-1'>Une question, un besoin particulier ?</p>
      <p>L'équipe de la cartographie vous accompagne dans votre intégration.</p>
      <p>
        Écrivez-nous à{' '}
        <ExternalLink href={`mailto:${contactEmail}`} color='link-primary'>
          {contactEmail}
        </ExternalLink>
        .
      </p>
    </aside>
  </div>
);
