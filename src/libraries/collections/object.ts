export const pick =
  <T extends object, K extends keyof T>(keys: readonly K[]) =>
  (source: T): Pick<T, K> =>
    Object.fromEntries(keys.map((key) => [key, source[key]])) as Pick<T, K>;

export const ifPresent = <K extends string, V>(key: K, value: V | null | undefined): Partial<Record<K, V>> =>
  value ? ({ [key]: value } as Record<K, V>) : {};
