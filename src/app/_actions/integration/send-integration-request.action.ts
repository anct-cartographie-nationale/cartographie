'use server';

import { actionBuilder, ServerActionSuccess, withInput } from '@arckit/nextjs/action';
import { withErrorReporter } from '@/configuration/telemetry/error-reporter/server';
import { withActionLogger } from '@/configuration/telemetry/logger/server';
import { prevenirLEquipe } from '@/features/integration/abilities/generate-embed/domain/prevenir-l-equipe';
import { programmerUnEnvoi } from '@/features/integration/abilities/generate-embed/implementations/programmer-un-envoi';
import { sendIntegrationRequest } from '@/features/integration/abilities/generate-embed/implementations/send-integration-request';
import { suivisDesDemandes } from '@/features/integration/abilities/generate-embed/implementations/suivis-des-demandes';
import { integrationRequestSchema } from '@/features/integration/domain';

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
