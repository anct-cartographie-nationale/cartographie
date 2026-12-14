import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { withStaticBearerAuth } from './with-static-bearer-auth';

const requestWith = (headers: Record<string, string>): NextRequest =>
  new NextRequest('https://cartographie.example.fr/api/cache/reset', { method: 'POST', headers });

describe('withStaticBearerAuth', () => {
  it('should let a request with the expected token through', async () => {
    expect(await withStaticBearerAuth('secret')({}, requestWith({ Authorization: 'Bearer secret' }))).toStrictEqual({
      ctx: {}
    });
  });

  it('should refuse a request without authorization header', async () => {
    expect(await withStaticBearerAuth('secret')({}, requestWith({}))).toMatchObject({ status: 401 });
  });

  it('should refuse a request with another authorization scheme', async () => {
    expect(await withStaticBearerAuth('secret')({}, requestWith({ Authorization: 'Basic secret' }))).toMatchObject({
      status: 401
    });
  });

  it('should refuse a bearer authorization without token', async () => {
    expect(await withStaticBearerAuth('secret')({}, requestWith({ Authorization: 'Bearer' }))).toMatchObject({ status: 401 });
  });

  it('should forbid a request with a wrong token', async () => {
    expect(await withStaticBearerAuth('secret')({}, requestWith({ Authorization: 'Bearer wrong' }))).toMatchObject({
      status: 403
    });
  });
});
