import { render } from 'react-email';
import { serverEnv } from '@/env.server';
import { smtpTransporter } from '@/libraries/email';
import type { LieuErrorReport } from '../domain/lieu-error-report.schema';
import { LieuErrorReportEmail } from './lieu-error-report.email';

export const sendLieuErrorReport = async (report: LieuErrorReport): Promise<void> => {
  const transporter = smtpTransporter({
    host: serverEnv.SMTP_HOST,
    port: serverEnv.SMTP_PORT,
    user: serverEnv.SMTP_USER,
    pass: serverEnv.SMTP_PASS
  });

  await transporter.sendMail({
    from: serverEnv.CONTACT_EMAIL_FROM,
    to: serverEnv.CONTACT_EMAIL_TO,
    ...(report.email ? { replyTo: report.email } : {}),
    subject: `[Cartographie] Erreur signalée — ${report.lieuNom}`,
    html: await render(LieuErrorReportEmail(report))
  });
};
