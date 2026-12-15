'use server';

import { actionBuilder, ServerActionSuccess, withInput } from '@arckit/nextjs/action';
import { withErrorReporter } from '@/configuration/telemetry/error-reporter/server';
import { withActionLogger } from '@/configuration/telemetry/logger/server';
import { signalerUneErreurValidation } from '@/features/contact/abilities/signaler-une-erreur/action/signaler-une-erreur.validation';
import { signalerUneErreur } from '@/features/contact/abilities/signaler-une-erreur/domain/signaler-une-erreur';
import { envoyerLeSignalement } from '@/features/contact/abilities/signaler-une-erreur/implementations/email/envoyer-le-signalement.mutation';

const signaler = signalerUneErreur({ envoyerLeSignalement });

export const signalerUneErreurAction = actionBuilder()
  .use(withInput((raw) => signalerUneErreurValidation.parse(raw)))
  .use(withActionLogger('action:contact:report-lieu-error'))
  .use(withErrorReporter('sendLieuErrorReportAction'))
  .execute<void, 'internal-error'>(async ({ input }) => {
    await signaler({ signalement: input });
    return ServerActionSuccess();
  });
