import { render } from 'react-email';
import { serverEnv } from '@/env.server';
import { smtpTransporter } from '@/libraries/email';
import type { SignalerUneErreur } from '../../domain/ports';
import { LieuErrorReportEmail } from './lieu-error-report.email';

export const signalerUneErreur: SignalerUneErreur = async (signalement) => {
  const transporter = smtpTransporter({
    host: serverEnv.SMTP_HOST,
    port: serverEnv.SMTP_PORT,
    user: serverEnv.SMTP_USER,
    pass: serverEnv.SMTP_PASS
  });

  await transporter.sendMail({
    from: serverEnv.CONTACT_EMAIL_FROM,
    to: serverEnv.CONTACT_EMAIL_TO,
    ...(signalement.email ? { replyTo: signalement.email } : {}),
    subject: `[Cartographie] Erreur signalée — ${signalement.lieuNom}`,
    html: await render(LieuErrorReportEmail(signalement))
  });
};
