import nodemailer, { type Transporter } from 'nodemailer';

export type SmtpConfig = {
  host: string | undefined;
  port: number;
  user: string | undefined;
  pass: string | undefined;
};

const PORT_SMTP_CHIFFRE = 465;

export const smtpTransporter = ({ host, port, user, pass }: SmtpConfig): Transporter =>
  host == null
    ? nodemailer.createTransport({ jsonTransport: true })
    : nodemailer.createTransport({ host, port, secure: port === PORT_SMTP_CHIFFRE, auth: { user, pass } });
