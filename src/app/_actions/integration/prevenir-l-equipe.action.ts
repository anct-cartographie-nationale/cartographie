'use server';

import { actionBuilder, ServerActionSuccess, withInput } from '@arckit/nextjs/action';
import { withErrorReporter } from '@/configuration/telemetry/error-reporter/server';
import { withActionLogger } from '@/configuration/telemetry/logger/server';
import { integrationRequestSchema } from '@/features/integration/abilities/prevenir-l-equipe/action/prevenir-l-equipe.validation';
import { prevenirLEquipe } from '@/features/integration/abilities/prevenir-l-equipe/domain/prevenir-l-equipe';
import { sendIntegrationRequest } from '@/features/integration/abilities/prevenir-l-equipe/implementations/email/envoyer-la-demande.mutation';
import { programmerUnEnvoi } from '@/features/integration/abilities/prevenir-l-equipe/implementations/memory/programmer-un-envoi.adapter';
import { suivisDesDemandes } from '@/features/integration/abilities/prevenir-l-equipe/implementations/memory/suivis-des-demandes.adapter';

const submitIntegrationRequest = prevenirLEquipe({
  envoyerLaDemande: sendIntegrationRequest,
  programmerUnEnvoi,
  lireLHeure: () => Date.now(),
  suivis: suivisDesDemandes()
});

export const sendIntegrationRequestAction = actionBuilder()
  .use(withInput((raw) => integrationRequestSchema.parse(raw)))
  .use(withActionLogger('action:integration:send'))
  .use(withErrorReporter('sendIntegrationRequestAction'))
  .execute<void>(async ({ input }) => {
    await submitIntegrationRequest(input);
    return ServerActionSuccess();
  });
