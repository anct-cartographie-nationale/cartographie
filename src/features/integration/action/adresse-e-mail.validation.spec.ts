import { describe, expect, it } from 'vitest';
import { emailSchema } from './adresse-e-mail.validation';

describe('emailSchema', () => {
  it('should accept an address', () => {
    expect(emailSchema.safeParse('marie@example.fr').success).toBe(true);
  });

  it('should explain an invalid address', () => {
    expect(emailSchema.safeParse('marie').error?.issues[0]?.message).toBe('Adresse e-mail invalide');
  });
});
