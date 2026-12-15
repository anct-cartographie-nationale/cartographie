import { describe, expect, it } from 'vitest';
import { contactMailtoHref } from './contact-mailto.presenter';

describe('contactMailtoHref', () => {
  it('should write a contact request to the cartographie team', () => {
    expect(contactMailtoHref()).toBe('mailto:carto@inclusion-numerique.anct.gouv.fr?subject=Demande%20de%20contact');
  });
});
