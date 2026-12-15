import { render } from 'react-email';
import { serverEnv } from '@/env.server';
import { smtpTransporter } from '@/libraries/email';
import type { SendContactMessage } from '../domain/send-contact-message';
import { ContactMessageEmail } from './contact-message.email';

export const sendContactMessage: SendContactMessage = async (demande) => {
  const transporter = smtpTransporter({
    host: serverEnv.SMTP_HOST,
    port: serverEnv.SMTP_PORT,
    user: serverEnv.SMTP_USER,
    pass: serverEnv.SMTP_PASS
  });

  const html = await render(ContactMessageEmail(demande));

  await transporter.sendMail({
    from: serverEnv.CONTACT_EMAIL_FROM,
    to: serverEnv.CONTACT_EMAIL_TO,
    replyTo: demande.email,
    subject: `[Cartographie] ${demande.typeDemande} — ${demande.prenom} ${demande.nom}`,
    html
  });
};
