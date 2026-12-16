import { CodeDeTerritoire } from '../../../../domain/code-de-territoire';
import type { Courriel } from '../../../../domain/courriel';
import type { IntegrationRequest, IntegrationUsage, Vue } from '../../../../domain/integration-request';
import type { Territoire } from '../../domain/territoire';

const OUTPUT_HINT = "pour obtenir votre lien, votre code d'intégration ou votre QR code.";

export const missingHint = ({ hasEmail, hasTerritoire }: { hasEmail: boolean; hasTerritoire: boolean }): string => {
  if (!(hasEmail || hasTerritoire)) {
    return `Renseignez votre adresse e-mail et sélectionnez un territoire ${OUTPUT_HINT}`;
  }
  if (!hasEmail) {
    return `Renseignez votre adresse e-mail ${OUTPUT_HINT}`;
  }
  return `Sélectionnez un territoire ${OUTPUT_HINT}`;
};

const requestTerritoire = (territoire: Territoire): IntegrationRequest['territoire'] =>
  territoire.type === 'epci'
    ? {
        type: 'epci',
        code: CodeDeTerritoire(territoire.code),
        nom: territoire.nom,
        nombreCommunes: territoire.filtre.codes.length
      }
    : { type: territoire.type, code: CodeDeTerritoire(territoire.code), nom: territoire.nom };

export const integrationRequest = ({
  email,
  territoire,
  vue,
  usage
}: {
  email: Courriel;
  territoire: Territoire;
  vue: Vue;
  usage: IntegrationUsage;
}): IntegrationRequest => ({ email, territoire: requestTerritoire(territoire), vue, ...usage });
