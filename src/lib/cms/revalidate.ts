import { revalidatePath } from 'next/cache';

/**
 * Safely invalidates public Indonesian and English layouts/pages after CMS writes.
 * Wrapped in try/catch so Vitest integration tests outside a Next.js runtime succeed cleanly.
 */
export function revalidatePublicContent() {
  try {
    revalidatePath('/id', 'layout');
    revalidatePath('/en', 'layout');
  } catch {
    // No Next.js request store active (e.g. unit/integration test runner)
  }
}
