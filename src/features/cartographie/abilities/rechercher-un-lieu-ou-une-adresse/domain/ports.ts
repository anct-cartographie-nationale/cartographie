export type SourceDeSuggestions<Recherche> = {
  name: string;
  search: (input: string) => Recherche;
};
