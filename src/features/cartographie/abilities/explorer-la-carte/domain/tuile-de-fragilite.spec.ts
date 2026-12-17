import { describe, expect, it } from 'vitest';
import { tuileInconnue } from './errors';
import { tuileDeFragilite } from './tuile-de-fragilite';

describe('tuileDeFragilite', () => {
  it.each<[string, string[], ReturnType<typeof tuileDeFragilite>]>([
    ['un département', ['department', '6', '32', '23'], { maille: 'department', z: 6, x: 32, y: 23 }],
    ['une intercommunalité', ['epci', '8', '128', '90'], { maille: 'epci', z: 8, x: 128, y: 90 }],
    ['une commune', ['city', '12', '2048', '1440'], { maille: 'city', z: 12, x: 2048, y: 1440 }],
    ['la première tuile', ['department', '0', '0', '0'], { maille: 'department', z: 0, x: 0, y: 0 }],
    ['la dernière tuile', ['city', '14', '16383', '16383'], { maille: 'city', z: 14, x: 16_383, y: 16_383 }]
  ])('reconnaît %s', (_, segments, attendue) => {
    expect(tuileDeFragilite(segments)).toEqual(attendue);
  });

  it.each<[string, string[]]>([
    ['sans segment', []],
    ['d’une maille inconnue', ['iris', '6', '32', '23']],
    ['sans ligne', ['department', '6', '32']],
    ['avec un segment de trop', ['department', '6', '32', '23', '1']],
    ['qui remonte dans l’adresse', ['department', '..', '..', 'admin']],
    ['au zoom illisible', ['department', 'a', '32', '23']],
    ['à la colonne illisible', ['department', '6', '32?a=b', '23']],
    ['à la ligne illisible', ['department', '6', '32', '/23']],
    ['à la ligne précédée d’une espace', ['department', '6', '32', ' 23']],
    ['à la ligne suivie d’une espace', ['department', '6', '32', '23 ']],
    ['au nombre négatif', ['department', '6', '-1', '23']],
    ['au nombre décimal', ['department', '6', '32', '2.5']],
    ['au nombre précédé d’un zéro', ['department', '06', '32', '23']],
    ['au zoom trop grand', ['city', '15', '0', '0']],
    ['à la colonne hors de la grille', ['department', '6', '64', '23']],
    ['à la ligne hors de la grille', ['department', '6', '32', '64']]
  ])('refuse une tuile %s', (_, segments) => {
    expect(tuileDeFragilite(segments)).toEqual(tuileInconnue());
  });
});
