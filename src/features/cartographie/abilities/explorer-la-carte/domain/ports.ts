export type MapStyle<Style, Carte> = {
  readonly style: Style;
  readonly couches: readonly { readonly id: string; readonly paint?: object }[];
  readonly addOverlays: (map: Carte) => void;
};
