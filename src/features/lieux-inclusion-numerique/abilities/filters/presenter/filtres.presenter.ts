export type Filtres = Readonly<Record<string, readonly string[] | string>>;

export type FiltresDeDisponibilite = {
  fraisACharge: string[];
  priseRdv: string[];
  ouvertActuellement: string[];
  ouvertLeWeekEnd: string[];
  source: string;
};

export type ParametresDeDisponibilite = Record<keyof FiltresDeDisponibilite, string>;

const SEPARATEUR = ',';

const COCHE = 'true';

const MINUTES_PAR_QUART_D_HEURE = 15;

const MILLISECONDES_PAR_MINUTE = 60_000;

const MILLISECONDES_PAR_QUART_D_HEURE = MINUTES_PAR_QUART_D_HEURE * MILLISECONDES_PAR_MINUTE;

const renseignee = (valeur: string): boolean => valeur !== '';

export const listeDuParametre = (parametre: string): string[] => parametre.split(SEPARATEUR).filter(renseignee);

export const parametreDeLaListe = (liste: readonly string[]): string => liste.filter(renseignee).join(SEPARATEUR);

const nombreDeValeurs = (valeur: readonly string[] | string): number =>
  typeof valeur === 'string' ? Number(renseignee(valeur)) : valeur.length;

export const nombreDeFiltresChoisis = (filtres: Filtres): number =>
  Object.values(filtres).reduce((total, valeur) => total + nombreDeValeurs(valeur), 0);

export const filtresInchanges = (avant: Filtres, apres: Filtres): boolean =>
  Object.keys(avant).every((cle) => JSON.stringify(avant[cle]) === JSON.stringify(apres[cle]));

export const arrondiAuQuartDHeure = (date: Date): string =>
  new Date(Math.floor(date.getTime() / MILLISECONDES_PAR_QUART_D_HEURE) * MILLISECONDES_PAR_QUART_D_HEURE).toISOString();

const caseDuParametre = (parametre: string): string[] => (renseignee(parametre) ? [COCHE] : []);

export const disponibiliteDuParametre = ({
  fraisACharge,
  priseRdv,
  ouvertActuellement,
  ouvertLeWeekEnd,
  source
}: ParametresDeDisponibilite): FiltresDeDisponibilite => ({
  fraisACharge: listeDuParametre(fraisACharge),
  priseRdv: listeDuParametre(priseRdv),
  ouvertActuellement: caseDuParametre(ouvertActuellement),
  ouvertLeWeekEnd: caseDuParametre(ouvertLeWeekEnd),
  source
});

const parametreDeLaCase = (caseCochee: readonly string[], valeur: string): string => (caseCochee.includes(COCHE) ? valeur : '');

export const parametresDeDisponibilite = (
  { fraisACharge, priseRdv, ouvertActuellement, ouvertLeWeekEnd, source }: FiltresDeDisponibilite,
  maintenant: Date
): ParametresDeDisponibilite => ({
  fraisACharge: parametreDeLaListe(fraisACharge),
  priseRdv: parametreDeLaListe(priseRdv),
  ouvertActuellement: parametreDeLaCase(ouvertActuellement, arrondiAuQuartDHeure(maintenant)),
  ouvertLeWeekEnd: parametreDeLaCase(ouvertLeWeekEnd, COCHE),
  source
});

export const sourcesProposees = (sources: readonly string[], source: string): readonly string[] =>
  renseignee(source) && !sources.includes(source) ? [source, ...sources] : sources;
