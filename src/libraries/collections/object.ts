export const pick =
  <T extends object>(keys: readonly (keyof T)[]) =>
  (source: T): T =>
    Object.fromEntries(keys.map((key) => [key, source[key]])) as T;

export const ifPresent = <K extends string, V>(key: K, value: V | null | undefined): Partial<Record<K, V>> =>
  value ? ({ [key]: value } as Record<K, V>) : {};
