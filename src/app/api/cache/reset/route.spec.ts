import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { POST } from './route';

const resetWith = (headers: Record<string, string>) =>
  POST(new NextRequest('http://localhost/api/cache/reset', { method: 'POST', headers }));

describe('POST /api/cache/reset', () => {
  it('should ask for credentials without authorization header', async () => {
    expect((await resetWith({})).status).toBe(401);
  });

  it('should ask for credentials with another scheme than bearer', async () => {
    expect((await resetWith({ Authorization: 'Basic specifications' })).status).toBe(401);
  });

  it('should refuse a wrong token', async () => {
    expect((await resetWith({ Authorization: 'Bearer mauvais-jeton' })).status).toBe(403);
  });
});
