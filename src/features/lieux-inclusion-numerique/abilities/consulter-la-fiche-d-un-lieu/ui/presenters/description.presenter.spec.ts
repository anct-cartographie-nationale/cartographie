import { describe, expect, it } from 'vitest';
import { passagesDeLaDescription } from './description.presenter';

type Noeud = string | { balise: string };

const paragraphe: Noeud = { balise: 'p' };
const liste: Noeud = { balise: 'ul' };
const gras: Noeud = { balise: 'strong' };

const passages = passagesDeLaDescription<Noeud>((noeud) => noeud === paragraphe || noeud === liste);

describe('passages de la description', () => {
  it('réunit un texte brut et ses mises en forme dans un seul passage en ligne', () => {
    expect(passages(['Accueil ', gras, ' pour tous'])).toEqual([
      { cle: 'passage-0', enLigne: true, noeuds: ['Accueil ', gras, ' pour tous'] }
    ]);
  });

  it('garde chaque bloc dans son propre passage', () => {
    expect(passages([paragraphe, liste])).toEqual([
      { cle: 'passage-0', enLigne: false, noeuds: [paragraphe] },
      { cle: 'passage-1', enLigne: false, noeuds: [liste] }
    ]);
  });

  it('sépare le texte posé avant et après un bloc', () => {
    expect(passages(['Ateliers :', liste, 'Sur ', gras])).toEqual([
      { cle: 'passage-0', enLigne: true, noeuds: ['Ateliers :'] },
      { cle: 'passage-1', enLigne: false, noeuds: [liste] },
      { cle: 'passage-2', enLigne: true, noeuds: ['Sur ', gras] }
    ]);
  });

  it('oublie les blancs entre deux blocs, mais pas ceux d’un texte', () => {
    expect(passages([paragraphe, '\n', liste, gras, ' '])).toEqual([
      { cle: 'passage-0', enLigne: false, noeuds: [paragraphe] },
      { cle: 'passage-2', enLigne: false, noeuds: [liste] },
      { cle: 'passage-3', enLigne: true, noeuds: [gras, ' '] }
    ]);
  });

  it('ne trouve aucun passage dans une description vide', () => {
    expect(passages([])).toEqual([]);
  });
});
