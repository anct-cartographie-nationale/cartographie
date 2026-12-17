import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { GET } from './route';

const tuile = (...params: string[]) =>
  GET(new NextRequest('http://localhost/api/fragilite-numerique'), { params: Promise.resolve({ params }) });

describe('GET /api/fragilite-numerique', () => {
  it.each([
    ['une maille inconnue', ['iris', '6', '32', '23']],
    ['une position qui remonte dans l’adresse', ['department', '..', '..', 'admin']]
  ])('répond 404 à %s, sans interroger le service', async (_, segments) => {
    expect((await tuile(...segments)).status).toBe(404);
  });
});
