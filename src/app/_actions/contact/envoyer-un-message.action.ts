'use server';

import { actionBuilder, ServerActionSuccess, withInput } from '@arckit/nextjs/action';
import { withErrorReporter } from '@/configuration/telemetry/error-reporter/server';
import { withActionLogger } from '@/configuration/telemetry/logger/server';
import { envoyerUnMessageValidation } from '@/features/contact/abilities/envoyer-un-message/action/envoyer-un-message.validation';
import { envoyerUnMessage } from '@/features/contact/abilities/envoyer-un-message/domain/envoyer-un-message';
import { envoyerLeMessage } from '@/features/contact/abilities/envoyer-un-message/implementations/email/envoyer-le-message.mutation';

const envoyer = envoyerUnMessage({ envoyerLeMessage });

export const envoyerUnMessageAction = actionBuilder()
  .use(withInput((raw) => envoyerUnMessageValidation.parse(raw)))
  .use(withActionLogger('action:contact:send'))
  .use(withErrorReporter('sendContactMessageAction'))
  .execute<void, 'internal-error'>(async ({ input }) => {
    await envoyer({ demande: input, maintenant: new Date() });
    return ServerActionSuccess();
  });
