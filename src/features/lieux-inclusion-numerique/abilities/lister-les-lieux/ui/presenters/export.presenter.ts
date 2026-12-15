const SEUIL_D_UN_EXPORT_LONG = 2000;

const FIN_DE_PHRASE = '. ';

export type LigneDuMessage = { texte: string; retourALaLigne: boolean };

export const messageDExport = (lieuxCount: number): string =>
  `Export de ${lieuxCount} lieux en cours…${lieuxCount > SEUIL_D_UN_EXPORT_LONG ? ' Cela peut prendre un peu de temps.' : ''}`;

export const lignesDuMessageDErreur = (message: string): LigneDuMessage[] =>
  message.split(FIN_DE_PHRASE).map((phrase, index, phrases) => {
    const retourALaLigne = index < phrases.length - 1;
    return { texte: retourALaLigne ? `${phrase}.` : phrase, retourALaLigne };
  });
