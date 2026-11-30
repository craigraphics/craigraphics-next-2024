import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

export const config = {
  // Exclude API routes, Next.js internals, static files, and service workers
  // The pattern excludes any path that contains a dot (file extensions)
  matcher: [
    '/((?!api|_next|_vercel|sitemap|robots|.*\\..*).*)',
  ],
};
