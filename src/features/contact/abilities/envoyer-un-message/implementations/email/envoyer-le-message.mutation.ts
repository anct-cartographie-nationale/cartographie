import { render } from 'react-email';
import { serverEnv } from '@/env.server';
import { smtpTransporter } from '@/libraries/email';
import type { EnvoyerLeMessage } from '../../domain/ports';
import { ContactMessageEmail } from './contact-message.email';

export const envoyerLeMessage: EnvoyerLeMessage = async ({ objet, repondreA, demande, envoyeLe }) => {
  const transporter = smtpTransporter({
    host: serverEnv.SMTP_HOST,
    port: serverEnv.SMTP_PORT,
    user: serverEnv.SMTP_USER,
    pass: serverEnv.SMTP_PASS
  });

  await transporter.sendMail({
    from: serverEnv.CONTACT_EMAIL_FROM,
    to: serverEnv.CONTACT_EMAIL_TO,
    replyTo: repondreA,
    subject: objet,
    html: await render(ContactMessageEmail({ ...demande, sentAt: envoyeLe }))
  });
};
