import { afterEach } from 'vitest';
import { commands } from 'vitest/browser';

const HORS_LETTRES_ET_CHIFFRES = /[^\p{L}\d]+/gu;

const enDocument = (contenu: string) =>
  `<!DOCTYPE html><html lang="fr"><head><title>Story</title></head><body>${contenu}</body></html>`;

const nomDeFichier = (nom: string) => nom.replaceAll(HORS_LETTRES_ET_CHIFFRES, '-');

afterEach(async ({ task }) => {
  if (task.result?.state === 'fail') {
    return;
  }

  await commands.writeFile(
    `bilan-stories/html/${nomDeFichier(`${task.file.name} ${task.name}`)}.html`,
    enDocument(document.body.innerHTML)
  );
});
