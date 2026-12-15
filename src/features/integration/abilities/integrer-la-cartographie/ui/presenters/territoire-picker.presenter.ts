export const sortedByNom = <T extends { nom: string }>(territoires: readonly T[]): T[] =>
  [...territoires].sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));

export const sortedByCode = <T extends { code: string }>(territoires: readonly T[]): T[] =>
  [...territoires].sort((a, b) => a.code.localeCompare(b.code, 'fr', { numeric: true }));
