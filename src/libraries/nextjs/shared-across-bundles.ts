export const sharedAcrossBundles = <T>(name: string, create: () => T): T => {
  const globalScope = globalThis as typeof globalThis & { __sharedAcrossBundles?: Map<string, unknown> };
  if (!globalScope.__sharedAcrossBundles) {
    globalScope.__sharedAcrossBundles = new Map();
  }
  const registry = globalScope.__sharedAcrossBundles;
  if (!registry.has(name)) {
    registry.set(name, create());
  }
  return registry.get(name) as T;
};
