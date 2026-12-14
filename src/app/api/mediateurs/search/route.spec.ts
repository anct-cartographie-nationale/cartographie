import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { GET } from './route';

describe('GET /api/mediateurs/search', () => {
  it('should refuse a search without text', async () => {
    expect((await GET(new NextRequest('http://localhost/api/mediateurs/search'))).status).toBe(422);
  });
});
