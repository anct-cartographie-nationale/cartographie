import { describe, expect, it } from 'vitest';
import { fuseauHoraireDuCodeInsee, fuseauHoraireDuDepartement } from './fuseau-horaire';

describe('fuseau horaire', () => {
  it('should give the Paris time zone to a metropolitan departement', () => {
    expect(fuseauHoraireDuDepartement('69')).toBe('Europe/Paris');
  });

  it('should give the Paris time zone to Corsica', () => {
    expect(fuseauHoraireDuDepartement('2A')).toBe('Europe/Paris');
  });

  it('should give the Guadeloupe time zone to departement 971', () => {
    expect(fuseauHoraireDuDepartement('971')).toBe('America/Guadeloupe');
  });

  it('should give the Martinique time zone to departement 972', () => {
    expect(fuseauHoraireDuDepartement('972')).toBe('America/Martinique');
  });

  it('should give the Cayenne time zone to departement 973', () => {
    expect(fuseauHoraireDuDepartement('973')).toBe('America/Cayenne');
  });

  it('should give the Reunion time zone to departement 974', () => {
    expect(fuseauHoraireDuDepartement('974')).toBe('Indian/Reunion');
  });

  it('should give the Mayotte time zone to departement 976', () => {
    expect(fuseauHoraireDuDepartement('976')).toBe('Indian/Mayotte');
  });

  it('should give the Marigot time zone to departement 978', () => {
    expect(fuseauHoraireDuDepartement('978')).toBe('America/Marigot');
  });

  it('should fall back to the Paris time zone for an unknown departement', () => {
    expect(fuseauHoraireDuDepartement('99')).toBe('Europe/Paris');
  });

  it('should give the time zone of the departement of a commune of La Reunion', () => {
    expect(fuseauHoraireDuCodeInsee('97411')).toBe('Indian/Reunion');
  });

  it('should give the time zone of the departement of a metropolitan commune', () => {
    expect(fuseauHoraireDuCodeInsee('69123')).toBe('Europe/Paris');
  });

  it('should fall back to the Paris time zone without INSEE code', () => {
    expect(fuseauHoraireDuCodeInsee(undefined)).toBe('Europe/Paris');
  });
});
