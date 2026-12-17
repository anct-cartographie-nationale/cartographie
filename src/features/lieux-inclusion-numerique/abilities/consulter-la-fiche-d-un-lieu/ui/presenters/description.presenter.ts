type Passage<TNoeud> = { readonly cle: string; readonly enLigne: boolean; readonly noeuds: readonly TNoeud[] };

const estBlanc = (noeud: unknown): boolean => typeof noeud === 'string' && noeud.trim() === '';

export const passagesDeLaDescription =
  <TNoeud>(estUnBloc: (noeud: TNoeud | undefined) => boolean) =>
  (noeuds: readonly TNoeud[]): readonly Passage<TNoeud>[] => {
    const debuts = noeuds.flatMap((noeud, rang) =>
      rang === 0 || estUnBloc(noeud) || estUnBloc(noeuds[rang - 1]) ? [rang] : []
    );

    return debuts
      .map((debut, rang) => ({
        cle: `passage-${debut}`,
        enLigne: !estUnBloc(noeuds[debut]),
        noeuds: noeuds.slice(debut, debuts[rang + 1])
      }))
      .filter((passage) => !passage.noeuds.every(estBlanc));
  };
