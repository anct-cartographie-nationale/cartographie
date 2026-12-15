import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { courrielEnHtml } from '@/libraries/react-email';
import { ApercuDuCourriel } from '@/libraries/react-email/components';
import { CodeDeTerritoire } from '../../../../domain/code-de-territoire';
import { Courriel } from '../../../../domain/courriel';
import type { IntegrationRequest } from '../../../../domain/integration-request';
import { IntegrationRequestEmail } from './integration-request.email';

const DEMANDE: IntegrationRequest = {
  email: Courriel('marie.dupont@example.fr'),
  territoire: { type: 'departement', code: CodeDeTerritoire('29'), nom: 'Finistère' },
  vue: 'filtree',
  sortie: 'iframe',
  lien: 'https://cartographie.societenumerique.gouv.fr/bretagne/finistere?territoire_type=departements&territoires=29',
  code: '<iframe src="https://cartographie.societenumerique.gouv.fr/bretagne/finistere?integration=iframe"></iframe>'
};

const ENVOYE_LE = new Date('2026-11-03T15:30:00');

const meta: Meta = {
  title: 'Courriels/Intégration/Demande d’intégration',
  render: (_, { loaded }) => <ApercuDuCourriel html={loaded['html']} />
};

export default meta;

type Story = StoryObj;

export const Iframe: Story = {
  name: 'Intégration par iframe d’un département',
  loaders: [courrielEnHtml(() => <IntegrationRequestEmail {...DEMANDE} sentAt={ENVOYE_LE} />)]
};

export const WebComponentPersonnalise: Story = {
  name: 'Web component personnalisé, sans logo',
  loaders: [
    courrielEnHtml(() => (
      <IntegrationRequestEmail
        {...DEMANDE}
        sortie='web-component'
        personnalisation={{ titre: 'Lieux du Finistère', logoUrl: '', couleurPrincipale: '#e1000f' }}
        code='<cartographie-inclusion-numerique app-name="Lieux du Finistère" primary-color="#e1000f"></cartographie-inclusion-numerique>'
        sentAt={ENVOYE_LE}
      />
    ))
  ]
};

export const LienDUneIntercommunalite: Story = {
  name: 'Lien vers la carte centrée sur une intercommunalité, sans code',
  loaders: [
    courrielEnHtml(() => (
      <IntegrationRequestEmail
        email={Courriel('marie.dupont@example.fr')}
        territoire={{ type: 'epci', code: CodeDeTerritoire('242900314'), nom: 'Brest Métropole', nombreCommunes: 8 }}
        vue='centree'
        sortie='lien'
        lien='https://cartographie.societenumerique.gouv.fr/bretagne/finistere?territoire_type=epcis&territoires=242900314'
        sentAt={ENVOYE_LE}
      />
    ))
  ]
};
