import { type Result, success } from '@/libraries/result';
import type { IntegrationRequest } from '../../../domain/integration-request';
import { type DemandeTransmise, demandeTransmise } from './demande-transmise';
import { endOfWindow, flushPending, receiveRequest, type ThrottleEntry, throttleKey } from './integration-request-throttle';
import type { PrevenirLEquipePorts } from './ports';

export type SuiteDeLaDemande =
  | { readonly suite: 'envoyee'; readonly message: DemandeTransmise }
  | { readonly suite: 'programmee'; readonly le: Date }
  | { readonly suite: 'ignoree' };

const envoyerLaDemandeGardee =
  ({ envoyerLaDemande, lireLeSuivi, enregistrerLeSuivi }: PrevenirLEquipePorts, cle: string) =>
  async (maintenant: Date): Promise<void> => {
    const suivi = lireLeSuivi(cle);
    if (suivi == null) {
      return;
    }
    const { entry, request } = flushPending(suivi.entry, maintenant);
    enregistrerLeSuivi(cle, { entry });
    if (request) {
      await envoyerLaDemande(demandeTransmise(request, maintenant));
    }
  };

const suiteSansEnvoi = (entry: ThrottleEntry): SuiteDeLaDemande =>
  entry.pending == null ? { suite: 'ignoree' } : { suite: 'programmee', le: endOfWindow(entry) };

export const prevenirLEquipe =
  (ports: PrevenirLEquipePorts) =>
  async ({
    demande,
    maintenant
  }: {
    readonly demande: IntegrationRequest;
    readonly maintenant: Date;
  }): Promise<Result<SuiteDeLaDemande, never>> => {
    const { envoyerLaDemande, programmerUnEnvoi, lireLeSuivi, enregistrerLeSuivi } = ports;
    const cle = throttleKey(demande);
    const suivi = lireLeSuivi(cle);
    const decision = receiveRequest(suivi?.entry, demande, maintenant);

    if (decision.dispatch === 'now') {
      const message = demandeTransmise(demande, maintenant);
      suivi?.cancel?.();
      enregistrerLeSuivi(cle, { entry: decision.entry });
      await envoyerLaDemande(message);
      return success({ suite: 'envoyee', message });
    }

    const cancel =
      decision.dispatch === 'later'
        ? programmerUnEnvoi(envoyerLaDemandeGardee(ports, cle), decision.at.getTime() - maintenant.getTime())
        : suivi?.cancel;
    enregistrerLeSuivi(cle, { entry: decision.entry, ...(cancel ? { cancel } : {}) });

    return success(suiteSansEnvoi(decision.entry));
  };
