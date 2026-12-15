import type { IntegrationRequest } from '../../../domain/integration-request';
import { flushPending, receiveRequest, throttleKey } from './integration-request-throttle';
import type { PrevenirLEquipePorts } from './ports';

export const prevenirLEquipe =
  ({ envoyerLaDemande, programmerUnEnvoi, lireLHeure, suivis }: PrevenirLEquipePorts) =>
  async (request: IntegrationRequest): Promise<void> => {
    const key = throttleKey(request);
    const current = suivis.get(key);
    const decision = receiveRequest(current?.entry, request, lireLHeure());

    if (decision.dispatch === 'now') {
      current?.cancel?.();
      suivis.set(key, { entry: decision.entry });
      await envoyerLaDemande(request);
      return;
    }

    if (decision.dispatch === 'later') {
      const cancel = programmerUnEnvoi(async () => {
        const scheduled = suivis.get(key);
        if (scheduled == null) {
          return;
        }
        const { entry, request: pending } = flushPending(scheduled.entry, lireLHeure());
        suivis.set(key, { entry });
        if (pending) {
          await envoyerLaDemande(pending);
        }
      }, decision.at - lireLHeure());
      suivis.set(key, { entry: decision.entry, cancel });
      return;
    }

    suivis.set(key, { entry: decision.entry, ...(current?.cancel ? { cancel: current.cancel } : {}) });
  };
