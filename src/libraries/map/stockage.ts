export const avecLeStockage = <T>(stockage: () => Storage, utiliser: (stockage: Storage) => T, sansStockage: T): T => {
  try {
    return utiliser(stockage());
  } catch {
    return sansStockage;
  }
};
