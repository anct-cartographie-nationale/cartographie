'use server';

import { actionBuilder, ServerActionSuccess, withInput } from '@arckit/nextjs/action';
import { withErrorReporter } from '@/configuration/telemetry/error-reporter/server';
import { withActionLogger } from '@/configuration/telemetry/logger/server';
import { contactFormSchema } from '@/features/contact/abilities/envoyer-un-message/action/envoyer-un-message.validation';
import { sendContactMessage } from '@/features/contact/abilities/envoyer-un-message/implementations/email/envoyer-un-message.mutation';

export const sendContactMessageAction = actionBuilder()
  .use(withInput((raw) => contactFormSchema.parse(raw)))
  .use(withActionLogger('action:contact:send'))
  .use(withErrorReporter('sendContactMessageAction'))
  .execute<void>(async ({ input }) => {
    await sendContactMessage(input);
    return ServerActionSuccess();
  });
