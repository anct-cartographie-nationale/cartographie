export type MapStyle<Style, Carte> = {
  style: Style;
  addOverlays: (map: Carte) => void;
};
