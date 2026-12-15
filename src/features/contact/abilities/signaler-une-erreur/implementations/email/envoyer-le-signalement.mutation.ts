import { render } from 'react-email';
import { serverEnv } from '@/env.server';
import { smtpTransporter } from '@/libraries/email';
import type { EnvoyerLeSignalement } from '../../domain/ports';
import { LieuErrorReportEmail } from './lieu-error-report.email';

export const envoyerLeSignalement: EnvoyerLeSignalement = async ({ objet, repondreA, signalement }) => {
  const transporter = smtpTransporter({
    host: serverEnv.SMTP_HOST,
    port: serverEnv.SMTP_PORT,
    user: serverEnv.SMTP_USER,
    pass: serverEnv.SMTP_PASS
  });

  await transporter.sendMail({
    from: serverEnv.CONTACT_EMAIL_FROM,
    to: serverEnv.CONTACT_EMAIL_TO,
    ...(repondreA ? { replyTo: repondreA } : {}),
    subject: objet,
    html: await render(LieuErrorReportEmail(signalement))
  });
};
