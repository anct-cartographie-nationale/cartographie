import { describe, expect, it } from 'vitest';
import { smtpTransporter } from './smtp-transporter';

describe('smtpTransporter', () => {
  it('should send nothing when no SMTP host is configured', async () => {
    const transporter = smtpTransporter({ host: undefined, port: 587, user: undefined, pass: undefined });

    const sent = await transporter.sendMail({ from: 'noreply@example.fr', to: 'carto@example.fr', subject: 'Test' });

    expect(sent.envelope).toStrictEqual({ from: 'noreply@example.fr', to: ['carto@example.fr'] });
  });
  it('should use an implicit TLS connection on port 465', () => {
    const transporter = smtpTransporter({ host: 'smtp.example.fr', port: 465, user: 'carto', pass: 'secret' });

    expect(transporter.options).toStrictEqual({
      host: 'smtp.example.fr',
      port: 465,
      secure: true,
      auth: { user: 'carto', pass: 'secret' }
    });
  });

  it('should upgrade the connection with STARTTLS on another port', () => {
    const transporter = smtpTransporter({ host: 'smtp.example.fr', port: 587, user: 'carto', pass: 'secret' });

    expect(transporter.options).toStrictEqual({
      host: 'smtp.example.fr',
      port: 587,
      secure: false,
      auth: { user: 'carto', pass: 'secret' }
    });
  });
});
