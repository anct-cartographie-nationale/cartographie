'use server';

import { actionBuilder, ServerActionSuccess, withInput } from '@arckit/nextjs/action';
import { withErrorReporter } from '@/configuration/telemetry/error-reporter/server';
import { withActionLogger } from '@/configuration/telemetry/logger/server';
import { prevenirLEquipeValidation } from '@/features/integration/abilities/prevenir-l-equipe/action/prevenir-l-equipe.validation';
import { prevenirLEquipe } from '@/features/integration/abilities/prevenir-l-equipe/domain/prevenir-l-equipe';
import { envoyerLaDemande } from '@/features/integration/abilities/prevenir-l-equipe/implementations/email/envoyer-la-demande.mutation';
import { programmerUnEnvoi } from '@/features/integration/abilities/prevenir-l-equipe/implementations/memory/programmer-un-envoi.adapter';
import {
  enregistrerLeSuivi,
  lireLeSuivi
} from '@/features/integration/abilities/prevenir-l-equipe/implementations/memory/suivis-des-demandes.adapter';

const prevenir = prevenirLEquipe({ envoyerLaDemande, programmerUnEnvoi, lireLeSuivi, enregistrerLeSuivi });

export const prevenirLEquipeAction = actionBuilder()
  .use(withInput((raw) => prevenirLEquipeValidation.parse(raw)))
  .use(withActionLogger('action:integration:send'))
  .use(withErrorReporter('sendIntegrationRequestAction'))
  .execute<void, 'internal-error'>(async ({ input }) => {
    await prevenir({ demande: input, maintenant: new Date() });
    return ServerActionSuccess();
  });
