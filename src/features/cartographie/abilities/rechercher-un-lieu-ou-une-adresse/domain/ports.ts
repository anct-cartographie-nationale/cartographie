export type SourceDeSuggestions<Recherche> = {
  readonly name: string;
  readonly search: (input: string) => Recherche;
};
