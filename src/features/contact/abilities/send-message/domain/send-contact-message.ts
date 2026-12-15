import type { DemandeDeContact } from './demande-de-contact';

export type SendContactMessage = (demande: DemandeDeContact) => Promise<void>;
