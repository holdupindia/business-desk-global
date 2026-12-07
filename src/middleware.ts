import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const host = request.headers.get('host') || '';
  const { pathname } = request.nextUrl;

  // Skip internal Next.js paths, API routes, admin dashboard, and static files
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/admin') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // Route founders.<domain> (including founders.localhost:3000) to /founders/*
  const isFoundersSubdomain =
    host.startsWith('founders.') || host.startsWith('founders.localhost');

  if (isFoundersSubdomain && !pathname.startsWith('/founders')) {
    const url = request.nextUrl.clone();
    url.pathname = pathname === '/' ? '/founders' : `/founders${pathname}`;
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
