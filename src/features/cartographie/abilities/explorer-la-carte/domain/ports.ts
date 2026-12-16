export type MapStyle<Style, Carte> = {
  readonly style: Style;
  readonly addOverlays: (map: Carte) => void;
};
