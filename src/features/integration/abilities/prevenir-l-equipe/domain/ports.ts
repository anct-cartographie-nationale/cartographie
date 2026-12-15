import type { DemandeTransmise } from './demande-transmise';
import type { ThrottleEntry } from './integration-request-throttle';

export type EnvoyerLaDemande = (demande: DemandeTransmise) => Promise<void>;

type AnnulerLEnvoi = () => void;

export type ProgrammerUnEnvoi = (envoi: (maintenant: Date) => Promise<void>, delai: number) => AnnulerLEnvoi;

export type SuiviDUneDemande = { readonly entry: ThrottleEntry; readonly cancel?: AnnulerLEnvoi };

export type LireLeSuivi = (cle: string) => SuiviDUneDemande | undefined;

export type EnregistrerLeSuivi = (cle: string, suivi: SuiviDUneDemande) => void;

export type PrevenirLEquipePorts = {
  readonly envoyerLaDemande: EnvoyerLaDemande;
  readonly programmerUnEnvoi: ProgrammerUnEnvoi;
  readonly lireLeSuivi: LireLeSuivi;
  readonly enregistrerLeSuivi: EnregistrerLeSuivi;
};
