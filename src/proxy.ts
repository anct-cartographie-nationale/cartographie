import { type NextRequest, NextResponse } from 'next/server';

export const proxy = (request: NextRequest) => {
  const response = NextResponse.next();
  response.headers.set('x-url', request.url);
  return response;
};

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|images|manifest.webmanifest).*)']
};
