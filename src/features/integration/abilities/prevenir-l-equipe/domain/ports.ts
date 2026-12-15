import type { IntegrationRequest } from '../../../domain/integration-request';
import type { ThrottleEntry } from './integration-request-throttle';

export type EnvoyerLaDemande = (request: IntegrationRequest) => Promise<void>;

type AnnulerLEnvoi = () => void;

export type ProgrammerUnEnvoi = (envoi: () => Promise<void>, delai: number) => AnnulerLEnvoi;

type LireLHeure = () => number;

export type SuivisDesDemandes = Map<string, { readonly entry: ThrottleEntry; readonly cancel?: AnnulerLEnvoi }>;

export type PrevenirLEquipePorts = {
  readonly envoyerLaDemande: EnvoyerLaDemande;
  readonly programmerUnEnvoi: ProgrammerUnEnvoi;
  readonly lireLHeure: LireLHeure;
  readonly suivis: SuivisDesDemandes;
};
