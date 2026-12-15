import type { IntegrationRequest, Sortie, Vue } from '../../../domain/integration-request';

export const SORTIE_LABELS: Record<Sortie, string> = {
  lien: 'Lien',
  'qr-code': 'QR code',
  iframe: 'iframe',
  'web-component': 'Web component'
};

const TERRITOIRE_LABELS: Record<IntegrationRequest['territoire']['type'], string> = {
  region: 'Région',
  departement: 'Département',
  epci: 'Intercommunalité',
  commune: 'Commune'
};

export const VUE_LABELS: Record<Vue, string> = {
  filtree: 'Uniquement les lieux du territoire',
  centree: 'Carte centrée sur le territoire'
};

export const territoireLabel = (territoire: IntegrationRequest['territoire']): string =>
  territoire.type === 'epci'
    ? `${TERRITOIRE_LABELS[territoire.type]} ${territoire.nom} (${territoire.nombreCommunes} communes)`
    : `${TERRITOIRE_LABELS[territoire.type]} ${territoire.nom} (${territoire.code})`;
