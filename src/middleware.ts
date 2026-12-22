import { NextResponse, type NextRequest } from 'next/server';

const LEGACY_REDIRECTS: Record<string, string> = {
  '/index.html': '/id',
  '/novel/layar-retak.html': '/id/journal/layar-retak',
  '/novel/Layaretak.html': '/id/journal/layar-retak',
};

function applySecurityHeaders(res: NextResponse, pathname: string): NextResponse {
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('X-Frame-Options', 'DENY');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.headers.set(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: blob:",
      "connect-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "frame-ancestors 'none'",
    ].join('; '),
  );

  if (pathname.startsWith('/admin') || pathname.startsWith('/api/v1/admin')) {
    res.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    res.headers.set('Cache-Control', 'no-store');
  }

  return res;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === '/') {
    const url = request.nextUrl.clone();
    url.pathname = '/id';
    return applySecurityHeaders(NextResponse.redirect(url, 307), pathname);
  }

  const legacyTarget = LEGACY_REDIRECTS[pathname];
  if (legacyTarget) {
    const url = request.nextUrl.clone();
    url.pathname = legacyTarget;
    return applySecurityHeaders(NextResponse.redirect(url, 301), pathname);
  }

  const requestHeaders = new Headers(request.headers);
  const detectedLang = pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'id';
  requestHeaders.set('x-ansor-lang', detectedLang);
  requestHeaders.set('x-ansor-pathname', pathname);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
  return applySecurityHeaders(response, pathname);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
