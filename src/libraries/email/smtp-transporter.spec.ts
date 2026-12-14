import { describe, expect, it } from 'vitest';
import { smtpTransporter } from './smtp-transporter';

describe('smtpTransporter', () => {
  it('should send nothing when no SMTP host is configured', async () => {
    const transporter = smtpTransporter({ host: undefined, port: 587, user: undefined, pass: undefined });

    const sent = await transporter.sendMail({ from: 'noreply@example.fr', to: 'carto@example.fr', subject: 'Test' });

    expect(sent.envelope).toStrictEqual({ from: 'noreply@example.fr', to: ['carto@example.fr'] });
  });
});
