import fs from 'node:fs';
import path from 'node:path';
import type { MetadataRoute } from 'next';
import { metadata } from './metadata';

export const dynamic = 'force-static';

const iconsDirectory = path.join(process.cwd(), 'public/icons');

const TAILLE_DANS_LE_NOM = /\d+x\d+/;
const listFilesInDirectory = (dir: string): string[] => fs.readdirSync(dir).map((file) => path.join('/icons', file));

const sizeFromFineName = (src: string): { sizes?: string } => {
  const sizes: string | undefined = src.match(TAILLE_DANS_LE_NOM)?.[0];
  return sizes ? { sizes } : {};
};

export const webManifest = (): MetadataRoute.Manifest => ({
  name: metadata.title,
  description: metadata.description,
  start_url: '/',
  display: 'standalone',
  background_color: '#ffffff',
  theme_color: '#000091',
  icons: listFilesInDirectory(iconsDirectory).map((src: string) => ({
    src,
    ...sizeFromFineName(src),
    type: 'image/png'
  }))
});

export default webManifest;
