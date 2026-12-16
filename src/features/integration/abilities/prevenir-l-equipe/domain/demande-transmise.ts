import type { Courriel } from '../../../domain/courriel';
import type { IntegrationRequest } from '../../../domain/integration-request';
import { integrationRequestSubject } from './integration-request-subject';

export type DemandeTransmise = {
  readonly objet: string;
  readonly repondreA: Courriel;
  readonly demande: IntegrationRequest;
  readonly envoyeeLe: Date;
};

export const demandeTransmise = (demande: IntegrationRequest, envoyeeLe: Date): DemandeTransmise => ({
  objet: integrationRequestSubject(demande),
  repondreA: demande.email,
  demande,
  envoyeeLe
});
