import { commands } from 'vitest/browser';
import { apresChaqueStory } from './apres-chaque-story';

const HORS_LETTRES_ET_CHIFFRES = /[^\p{L}\d]+/gu;

const enDocument = (contenu: string) =>
  `<!DOCTYPE html><html lang="fr"><head><title>Story</title></head><body>${contenu}</body></html>`;

const nomDeFichier = (nom: string) => nom.replaceAll(HORS_LETTRES_ET_CHIFFRES, '-');

apresChaqueStory(async ({ file, name }) => {
  await commands.writeFile(
    `bilan-stories/html/${nomDeFichier(`${file.name} ${name}`)}.html`,
    enDocument(document.body.innerHTML)
  );
});
