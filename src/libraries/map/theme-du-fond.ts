const PROPRIETES_COLOREES = [
  'background-color',
  'fill-color',
  'fill-outline-color',
  'line-color',
  'circle-color',
  'text-color',
  'text-halo-color',
  'icon-color'
] as const;

type Propriete = (typeof PROPRIETES_COLOREES)[number];

export type CoucheDuFond = { readonly id: string; readonly paint?: object };

type Regle = { readonly couche: RegExp; readonly couleur: string; readonly propriete?: RegExp };

export const PALETTE_SOMBRE = {
  autoroute: '#465A78',
  bati: '#2A2E34',
  batiContour: '#33373E',
  bois: '#1D2A23',
  chemin: '#4A4F57',
  eau: '#14304C',
  halo: 'rgba(22, 24, 28, 0.9)',
  limite: '#9C88C9',
  limiteDeCommune: '#4A4E55',
  parc: '#1F2D26',
  rail: '#474B52',
  relief: '#2C343A',
  rue: '#3A3F47',
  rueContour: '#2B2F35',
  sol: '#1E2126',
  solBati: '#22262B',
  texte: '#E6E8EB',
  texteDeLEau: '#7FA8D1',
  texteDeRue: '#A3A8AE',
  texteDiscret: '#9AA0A6',
  texteDuRelief: '#B89A8F',
  texteVert: '#7FB58A',
  zoneHumide: '#1B3138'
} as const;

const REGLES: readonly Regle[] = [
  { propriete: /halo/, couche: /./, couleur: PALETTE_SOMBRE.halo },
  { propriete: /text|icon/, couche: /hydro|maritime|barrage/i, couleur: PALETTE_SOMBRE.texteDeLEau },
  { propriete: /text|icon/, couche: /ocs|bois|parc|vert/i, couleur: PALETTE_SOMBRE.texteVert },
  { propriete: /text|icon/, couche: /- oro|phare/i, couleur: PALETTE_SOMBRE.texteDuRelief },
  { propriete: /text|icon/, couche: /odonyme|route|ferre/i, couleur: PALETTE_SOMBRE.texteDeRue },
  {
    propriete: /text|icon/,
    couche: /non commune|quartier|lieu-dit|bati|religieux|pays/i,
    couleur: PALETTE_SOMBRE.texteDiscret
  },
  { propriete: /text|icon/, couche: /./, couleur: PALETTE_SOMBRE.texte },
  { couche: /^background$/, couleur: PALETTE_SOMBRE.sol },
  { couche: /bordures/i, couleur: PALETTE_SOMBRE.sol },
  { couche: /limites - commune/i, couleur: PALETTE_SOMBRE.limiteDeCommune },
  { couche: /limites/i, couleur: PALETTE_SOMBRE.limite },
  { couche: /marais|mangrov|estran|humide|rocher hydro/i, couleur: PALETTE_SOMBRE.zoneHumide },
  { couche: /hydro |maritime|gue /i, couleur: PALETTE_SOMBRE.eau },
  { couche: /bois|for.t/i, couleur: PALETTE_SOMBRE.bois },
  { couche: /vegetation|cimeti.re|sportif|vert/i, couleur: PALETTE_SOMBRE.parc },
  { couche: /relief|glacier/i, couleur: PALETTE_SOMBRE.relief },
  { couche: /ext.rieur|axe central/i, couleur: PALETTE_SOMBRE.rueContour },
  { couche: /autoroute/i, couleur: PALETTE_SOMBRE.autoroute },
  { couche: /chemin/i, couleur: PALETTE_SOMBRE.chemin },
  { couche: /routi.r/i, couleur: PALETTE_SOMBRE.rue },
  { couche: /ferre/i, couleur: PALETTE_SOMBRE.rail },
  { propriete: /outline/, couche: /./, couleur: PALETTE_SOMBRE.batiContour },
  { couche: /construction/i, couleur: PALETTE_SOMBRE.batiContour },
  { couche: /bati surfacique|zai|peage/i, couleur: PALETTE_SOMBRE.bati },
  { couche: /./, couleur: PALETTE_SOMBRE.solBati }
];

const couleurSombre = (id: string, demandee: Propriete): string | undefined =>
  REGLES.find(({ couche, propriete }) => couche.test(id) && (propriete?.test(demandee) ?? true))?.couleur;

export const couleursDuFond = (couches: readonly CoucheDuFond[], sombre: boolean) =>
  couches.flatMap(({ id, paint = {} }) => {
    const claires = new Map(Object.entries(paint));

    return PROPRIETES_COLOREES.filter((propriete) => claires.has(propriete)).map((propriete) => ({
      couche: id,
      propriete,
      valeur: sombre ? couleurSombre(id, propriete) : claires.get(propriete)
    }));
  });
