import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { courrielEnHtml } from '@/libraries/react-email';
import { ApercuDuCourriel } from '@/libraries/react-email/components';
import { Courriel } from '../../../../domain/courriel';
import type { DemandeDeContact } from '../../domain/demande-de-contact';
import { ContactMessageEmail } from './contact-message.email';

const MESSAGE: DemandeDeContact = {
  prenom: 'Marie',
  nom: 'Dupont',
  email: Courriel('marie.dupont@example.fr'),
  statut: 'Médiateur numérique',
  typeDemande: 'Demander de mettre à jour une page',
  pageUrl: 'https://cartographie.societenumerique.gouv.fr/ile-de-france/paris/lieux/exemple-lieu',
  description: 'Bonjour,\n\nLes horaires du lieu ne sont plus à jour.\nLe lieu est désormais ouvert le samedi de 9h à 12h.'
};

const ENVOYE_LE = new Date('2026-04-30T14:30:00');

const meta: Meta = {
  title: 'Courriels/Contact/Message de contact',
  render: (_, { loaded }) => <ApercuDuCourriel html={loaded['html']} />
};

export default meta;

type Story = StoryObj;

export const Complet: Story = {
  name: 'Message avec une page concernée et une description',
  loaders: [courrielEnHtml(() => <ContactMessageEmail {...MESSAGE} sentAt={ENVOYE_LE} />)]
};

export const SansPageNiDescription: Story = {
  name: 'Signalement d’un bug, sans page concernée ni description',
  loaders: [
    courrielEnHtml(() => (
      <ContactMessageEmail {...MESSAGE} typeDemande='Bug' statut='Usager' pageUrl='' description='' sentAt={ENVOYE_LE} />
    ))
  ]
};
