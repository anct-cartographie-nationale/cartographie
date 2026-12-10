'use server';

import { actionBuilder, ServerActionSuccess, withInput } from '@arckit/nextjs/action';
import { withErrorReporter } from '@/configuration/telemetry/error-reporter/server';
import { withActionLogger } from '@/configuration/telemetry/logger/server';
import { lieuErrorReportSchema } from '@/features/contact/abilities/report-lieu-error/domain/lieu-error-report.schema';
import { sendLieuErrorReport } from '@/features/contact/abilities/report-lieu-error/implementations/send-lieu-error-report';

export const sendLieuErrorReportAction = actionBuilder()
  .use(withInput((raw) => lieuErrorReportSchema.parse(raw)))
  .use(withActionLogger('action:contact:report-lieu-error'))
  .use(withErrorReporter('sendLieuErrorReportAction'))
  .execute<void>(async ({ input }) => {
    await sendLieuErrorReport(input);
    return ServerActionSuccess();
  });
