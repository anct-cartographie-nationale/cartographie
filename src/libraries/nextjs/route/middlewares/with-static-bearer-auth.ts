import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

const authorizationError = (authorization: string | null, expectedToken: string): NextResponse | undefined => {
  if (!authorization) {
    return NextResponse.json({ error: 'Missing Authorization header' }, { status: 401 });
  }

  const [scheme, token] = authorization.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return NextResponse.json({ error: 'Invalid Authorization scheme' }, { status: 401 });
  }
  if (token !== expectedToken) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 403 });
  }

  return undefined;
};

export const withStaticBearerAuth =
  (expectedToken: string) =>
  (_ctx: object, request: NextRequest): Promise<{ ctx: object } | NextResponse> =>
    Promise.resolve(authorizationError(request.headers.get('Authorization'), expectedToken) ?? { ctx: {} });
