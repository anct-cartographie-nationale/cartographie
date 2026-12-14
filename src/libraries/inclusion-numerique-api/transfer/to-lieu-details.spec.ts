import { describe, expect, it } from 'vitest';
import type { LieuxRouteResponse } from '../routes';
import type { LieuDetails } from '../types';
import { toLieuDetails } from './to-lieu-details';

describe('to lieu details', () => {
  it('should transform minimal lieu to lieu details', () => {
    const lieu: LieuxRouteResponse[number] & { region: string; departement: string } = {
      id: '1',
      nom: 'Lieu 1',
      date_maj: '2025-09-15T08:23:00Z',
      pivot: '43497452600012',
      source: 'Coop',
      adresse: {
        numero_voie: '123',
        repetition: '',
        nom_voie: 'Rue Principale',
        commune: 'Paris',
        code_postal: '75001',
        code_insee: '75000'
      },
      departement: '75',
      region: 'Île-de-France',
      services: ['Aide aux démarches administratives']
    };

    const lieuDetails: LieuDetails = toLieuDetails(lieu);

    expect(lieuDetails).toEqual({
      id: '1',
      nom: 'Lieu 1',
      adresse: '123 Rue Principale, 75001 Paris',
      departement: '75',
      fuseauHoraire: 'Europe/Paris',
      region: 'Île-de-France',
      source: 'Coop',
      isFranceServices: false,
      isConum: false,
      dateMaj: '2025-09-15T08:23:00Z',
      labels: [],
      services: {
        competences: ['Aide aux démarches administratives'],
        cultureNumerique: [],
        materielInformatique: []
      },
      typesAccompagnement: [],
      publicsSpecifiques: [],
      fraisACharge: [],
      prisesEnChargeSpecifiques: [],
      modalitesAcces: [],
      mediateurs: []
    });
  });

  it('should transform maximal lieu to lieu details', () => {
    const lieu: LieuxRouteResponse[number] & { region: string; departement: string } = {
      id: '1',
      nom: 'Lieu 1',
      adresse: {
        numero_voie: '123',
        repetition: '',
        nom_voie: 'Rue Principale',
        commune: 'Paris',
        code_postal: '75001',
        code_insee: '75000'
      },
      departement: '75',
      region: 'Île-de-France',
      latitude: 48.8526,
      longitude: 2.3509,
      date_maj: '2025-09-15T08:23:00Z',
      pivot: '43497452600012',
      source: 'Coop',
      telephone: '+33612823657',
      courriels: 'contact@maisondelamarianne.fr',
      site_web: 'https://maisondelamarianne.fr/france-services-valdoie/',
      horaires: 'Mo-Fr 09:00-12:00,13:30-17:30; Tu 10:00-12:30,13:30-17:30',
      presentation_resume: 'Accompagnement à l’utilisation des outils numériques par les agriculteurs',
      presentation_detail:
        'L’Atelier Numérique est un espace de médiation et de ressource numérique labellisé « Espace Public Numérique ». Sesdomaines d’intervention sont la médiation numérique, l’insertion socio-professionnelle, l’Education aux Médias et àl’Information. Nous accompagnons les habitants de tout âge à la découverte et l’utilisation des outils numérique, via desaccès libres Mus in sagittis pellentesque auctor in. Quam vel purus fames est accumsan vel id ipsum dolor. Rutrum egestasin elementum platea erat pellentesque id ut at. Duis tincidunt bibendum diam proin. Velit feugiat cursus nisi neque siteget. Volutpat massa commodo eu quam pulvinar. Nulla dolor diam sem proin in purus bibendum orci pretium. Magna et turpisgravida ultrices hendrerit pellentesque lobortis bibendum lacus. Id nisl odio magna commodo massa amet massa. Ut a enimsodales id commodo massa nec. Mattis non integer quis libero lectus diam. Sit dolor suspendisse consectetur lobortis namvitae. Dictum purus lectus vel blandit duis molestie ac vulputate. Nunc molestie iaculis parturient commodo consequatdolor rhoncus lectus. Arcu odio morbi felis senectus dolor eu in',
      services: [
        'Aide aux démarches administratives',
        'Maîtrise des outils numériques du quotidien',
        'Insertion professionnelle via le numérique',
        'Utilisation sécurisée du numérique',
        'Parentalité et éducation avec le numérique',
        'Loisirs et créations numériques',
        'Compréhension du monde numérique',
        'Accès internet et matériel informatique',
        'Acquisition de matériel informatique à prix solidaire'
      ],
      publics_specifiquement_adresses: ['Jeunes', 'Étudiants', 'Familles et/ou enfants', 'Seniors', 'Femmes'],
      prise_en_charge_specifique: [
        'Surdité',
        'Handicaps moteurs',
        'Handicaps mentaux',
        'Illettrisme',
        'Langues étrangères (anglais)',
        'Langues étrangères (autres)',
        'Déficience visuelle'
      ],
      frais_a_charge: ['Gratuit', 'Gratuit sous condition', 'Payant'],
      dispositif_programmes_nationaux: ['France Services', 'Conseillers numériques'],
      formations_labels: ['Fabriques de Territoire', 'Formé à « Mon Espace Santé »'],
      autres_formations_labels: ['QPV', 'ZRR'],
      modalites_acces: [
        'Se présenter',
        'Téléphoner',
        'Contacter par mail',
        'Prendre un RDV en ligne',
        'Envoyer un mail avec une fiche de prescription'
      ],
      modalites_accompagnement: ['Accompagnement individuel', 'Dans un atelier collectif', 'En autonomie', 'À distance'],
      fiche_acces_libre: 'https://www.accessibilite.gouv.fr',
      prise_rdv: 'https://maisondelamarianne.fr/france-services-valdoie/rdv/',
      mediateurs: [
        {
          prenom: 'Bruno',
          nom: 'Desmarais',
          label: ['Conseiller Numérique', 'Aidants Connect'],
          email: 'nomprenom@mail.com',
          telephone: '06 12 34 56 78'
        },
        {
          prenom: 'Sofia',
          nom: 'Ben Youssef-Dubois',
          label: ['Aidants Connect'],
          email: 'nomprenom@mail.com',
          telephone: '06 98 76 54 32'
        },
        {
          prenom: 'Lucie',
          nom: 'Marchand',
          label: ['Conseiller Numérique']
        },
        { prenom: 'Yassine', nom: 'Trabelsi', label: [] },
        { prenom: 'Claire', nom: 'Martin', label: [] },
        { prenom: 'Théo', nom: 'Moreau', label: [] },
        { prenom: 'Omar', nom: 'Gharbi', label: [] }
      ]
    };

    const lieuDetails: LieuDetails = toLieuDetails(lieu);

    expect(lieuDetails).toEqual({
      id: '1',
      nom: 'Lieu 1',
      osmOpeningHours: 'Mo-Fr 09:00-12:00,13:30-17:30; Tu 10:00-12:30,13:30-17:30',
      isFranceServices: true,
      isConum: true,
      latitude: 48.8526,
      longitude: 2.3509,
      adresse: '123 Rue Principale, 75001 Paris',
      region: 'Île-de-France',
      departement: '75',
      fuseauHoraire: 'Europe/Paris',
      siteInternet: 'https://maisondelamarianne.fr/france-services-valdoie/',
      accessibilite: 'https://www.accessibilite.gouv.fr',
      telephone: '06 12 82 36 57',
      courriel: 'contact@maisondelamarianne.fr',
      priseRDV: 'https://maisondelamarianne.fr/france-services-valdoie/rdv/',
      description:
        'L’Atelier Numérique est un espace de médiation et de ressource numérique labellisé « Espace Public Numérique ». Sesdomaines d’intervention sont la médiation numérique, l’insertion socio-professionnelle, l’Education aux Médias et àl’Information. Nous accompagnons les habitants de tout âge à la découverte et l’utilisation des outils numérique, via desaccès libres Mus in sagittis pellentesque auctor in. Quam vel purus fames est accumsan vel id ipsum dolor. Rutrum egestasin elementum platea erat pellentesque id ut at. Duis tincidunt bibendum diam proin. Velit feugiat cursus nisi neque siteget. Volutpat massa commodo eu quam pulvinar. Nulla dolor diam sem proin in purus bibendum orci pretium. Magna et turpisgravida ultrices hendrerit pellentesque lobortis bibendum lacus. Id nisl odio magna commodo massa amet massa. Ut a enimsodales id commodo massa nec. Mattis non integer quis libero lectus diam. Sit dolor suspendisse consectetur lobortis namvitae. Dictum purus lectus vel blandit duis molestie ac vulputate. Nunc molestie iaculis parturient commodo consequatdolor rhoncus lectus. Arcu odio morbi felis senectus dolor eu in',
      source: 'Coop',
      dateMaj: '2025-09-15T08:23:00Z',
      labels: ['Fabriques de Territoire', 'Formé à « Mon Espace Santé »', 'QPV', 'ZRR'],
      services: {
        competences: [
          'Aide aux démarches administratives',
          'Maîtrise des outils numériques du quotidien',
          'Insertion professionnelle via le numérique',
          'Utilisation sécurisée du numérique',
          'Parentalité et éducation avec le numérique'
        ],
        cultureNumerique: ['Loisirs et créations numériques', 'Compréhension du monde numérique'],
        materielInformatique: [
          'Accès internet et matériel informatique',
          'Acquisition de matériel informatique à prix solidaire'
        ]
      },
      typesAccompagnement: ['Accompagnement individuel', 'Dans un atelier collectif', 'En autonomie', 'À distance'],
      publicsSpecifiques: ['Jeunes', 'Étudiants', 'Familles et/ou enfants', 'Seniors', 'Femmes'],
      fraisACharge: ['Gratuit', 'Gratuit sous condition', 'Payant'],
      prisesEnChargeSpecifiques: [
        'Surdité',
        'Handicaps moteurs',
        'Handicaps mentaux',
        'Illettrisme',
        'Langues étrangères (anglais)',
        'Langues étrangères (autres)',
        'Déficience visuelle'
      ],
      modalitesAcces: [
        'Se présenter',
        'Téléphoner',
        'Contacter par mail',
        'Prendre un RDV en ligne',
        'Envoyer un mail avec une fiche de prescription'
      ],
      mediateurs: [
        {
          nom: 'Bruno Desmarais',
          labels: ['Conseiller Numérique', 'Aidants Connect'],
          email: 'nomprenom@mail.com'
        },
        {
          nom: 'Sofia Ben Youssef-Dubois',
          labels: ['Aidants Connect'],
          email: 'nomprenom@mail.com'
        },
        {
          nom: 'Lucie Marchand',
          labels: ['Conseiller Numérique']
        },
        { nom: 'Yassine Trabelsi', labels: [] },
        { nom: 'Claire Martin', labels: [] },
        { nom: 'Théo Moreau', labels: [] },
        { nom: 'Omar Gharbi', labels: [] }
      ]
    });
  });

  it('should not have any description when the presentation has no text', () => {
    const { description } = toLieuDetails({
      id: '1',
      nom: 'Lieu 1',
      adresse: {
        numero_voie: '123',
        repetition: '',
        nom_voie: 'Rue Principale',
        commune: 'Paris',
        code_postal: '75001',
        code_insee: '75000'
      },
      departement: '75',
      region: 'Île-de-France',
      date_maj: '2025-09-15T08:23:00Z',
      pivot: '43497452600012',
      source: 'Coop',
      services: ['Aide aux démarches administratives'],
      presentation_detail: '<p></p>'
    });

    expect(description).toBeUndefined();
  });

  it('should transform lieu to lieu details with presentation_resume as description', () => {
    const lieu: LieuxRouteResponse[number] & { region: string; departement: string } = {
      id: '1',
      nom: 'Lieu 1',
      adresse: {
        numero_voie: '123',
        repetition: '',
        nom_voie: 'Rue Principale',
        commune: 'Paris',
        code_postal: '75001',
        code_insee: '75000'
      },
      departement: '75',
      region: 'Île-de-France',
      date_maj: '2025-09-15T08:23:00Z',
      pivot: '43497452600012',
      source: 'Coop',
      services: ['Aide aux démarches administratives'],
      presentation_resume: 'Accompagnement à l’utilisation des outils numériques par les agriculteurs'
    };

    const lieuDetails: LieuDetails = toLieuDetails(lieu);

    expect(lieuDetails).toEqual({
      id: '1',
      nom: 'Lieu 1',
      adresse: '123 Rue Principale, 75001 Paris',
      departement: '75',
      fuseauHoraire: 'Europe/Paris',
      region: 'Île-de-France',
      isFranceServices: false,
      isConum: false,
      description: 'Accompagnement à l’utilisation des outils numériques par les agriculteurs',
      source: 'Coop',
      dateMaj: '2025-09-15T08:23:00Z',
      labels: [],
      services: {
        competences: ['Aide aux démarches administratives'],
        cultureNumerique: [],
        materielInformatique: []
      },
      typesAccompagnement: [],
      publicsSpecifiques: [],
      fraisACharge: [],
      prisesEnChargeSpecifiques: [],
      modalitesAcces: [],
      mediateurs: []
    });
  });

  it('should have no service when the lieu has none', () => {
    const { services } = toLieuDetails({
      id: '1',
      nom: 'Lieu 1',
      adresse: {
        numero_voie: '123',
        repetition: '',
        nom_voie: 'Rue Principale',
        commune: 'Paris',
        code_postal: '75001',
        code_insee: '75000'
      },
      departement: '75',
      region: 'Île-de-France',
      date_maj: '2025-09-15T08:23:00Z',
      pivot: '43497452600012',
      source: 'Coop'
    });

    expect(services).toEqual({ competences: [], cultureNumerique: [], materielInformatique: [] });
  });

  it('should give the time zone of La Reunion to a lieu of Saint-Denis', () => {
    const { fuseauHoraire } = toLieuDetails({
      id: '1',
      nom: 'Lieu 1',
      adresse: {
        numero_voie: '2',
        repetition: '',
        nom_voie: 'Rue de Paris',
        commune: 'Saint-Denis',
        code_postal: '97400',
        code_insee: '97411'
      },
      departement: 'la-reunion',
      region: 'la-reunion',
      date_maj: '2025-09-15T08:23:00Z',
      pivot: '43497452600012',
      source: 'Coop'
    });

    expect(fuseauHoraire).toBe('Indian/Reunion');
  });

  it('should have no label for a mediateur without any', () => {
    const { mediateurs } = toLieuDetails({
      id: '1',
      nom: 'Lieu 1',
      adresse: {
        numero_voie: '123',
        repetition: '',
        nom_voie: 'Rue Principale',
        commune: 'Paris',
        code_postal: '75001',
        code_insee: '75000'
      },
      departement: '75',
      region: 'Île-de-France',
      date_maj: '2025-09-15T08:23:00Z',
      pivot: '43497452600012',
      source: 'Coop',
      mediateurs: [{ prenom: 'Omar', nom: 'Gharbi' }]
    });

    expect(mediateurs).toStrictEqual([{ nom: 'Omar Gharbi', labels: [] }]);
  });
});
