type Espacement = { ecartEnMs: number; maintenant: () => number };

export const espacerLesSignalements = (
  signaler: (sujet: string) => void,
  { ecartEnMs, maintenant }: Espacement
): ((sujet: string) => void) => {
  const derniers = new Map<string, number>();

  return (sujet) => {
    const instant = maintenant();
    const dernier = derniers.get(sujet);

    if (dernier !== undefined && instant - dernier < ecartEnMs) {
      return;
    }

    derniers.set(sujet, instant);
    signaler(sujet);
  };
};
