import { describe, expect, it } from 'vitest';
import { paginationSearchSchema } from './search-params.schema';

describe("paramètres de pagination de l'adresse du web component", () => {
  it('part de la première page sans page dans l’adresse', () => {
    expect(paginationSearchSchema.parse({}).page).toBe(1);
  });

  it("lit la page de l'adresse comme un nombre", () => {
    expect(paginationSearchSchema.parse({ page: '3' }).page).toBe(3);
  });

  it("garde les filtres de l'adresse à côté de la page", () => {
    expect(paginationSearchSchema.parse({ page: '2', services: 'Aide' })).toEqual({ page: 2, services: 'Aide' });
  });
});
