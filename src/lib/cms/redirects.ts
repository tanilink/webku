import { permanentRedirect, redirect } from 'next/navigation';
import { getActiveRedirect } from '@/db/queries';

/**
 * Checks the database `redirects` table for an unmatched path and executes a
 * loop-safe 301/302 redirect when found. Returns silently if none applies so callers
 * can invoke Next.js `notFound()` directly (preserving TypeScript control-flow narrowing).
 */
export async function maybeApplyDynamicRedirect(pathname: string): Promise<void> {
  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const redir = await getActiveRedirect(cleanPath);

  if (redir && redir.targetPath && redir.targetPath !== cleanPath) {
    // Guard against A -> B -> A loop
    const reverse = await getActiveRedirect(redir.targetPath);
    if (!reverse || reverse.targetPath !== cleanPath) {
      if (redir.statusCode === 302) {
        redirect(redir.targetPath);
      }
      permanentRedirect(redir.targetPath);
    }
  }
}
