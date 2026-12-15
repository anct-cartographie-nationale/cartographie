import type { DemandeDeContact } from './demande-de-contact';

export type EnvoyerUnMessage = (demande: DemandeDeContact) => Promise<void>;
