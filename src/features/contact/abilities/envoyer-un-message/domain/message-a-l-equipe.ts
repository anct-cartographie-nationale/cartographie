import type { Courriel } from '../../../domain/courriel';
import type { DemandeDeContact } from './demande-de-contact';

export type MessageALEquipe = {
  readonly objet: string;
  readonly repondreA: Courriel;
  readonly demande: DemandeDeContact;
  readonly envoyeLe: Date;
};

export const messageALEquipe = (demande: DemandeDeContact, envoyeLe: Date): MessageALEquipe => ({
  objet: `[Cartographie] ${demande.typeDemande} — ${demande.prenom} ${demande.nom}`,
  repondreA: demande.email,
  demande,
  envoyeLe
});
