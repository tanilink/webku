import { notFound } from 'next/navigation';
import { maybeApplyDynamicRedirect } from '@/lib/cms/redirects';

export const dynamic = 'force-dynamic';

export default async function CatchAllRedirectPage({
  params,
}: {
  params: Promise<{ catchall: string[] }>;
}) {
  const { catchall } = await params;
  const pathname = `/${catchall.join('/')}`;
  await maybeApplyDynamicRedirect(pathname);
  notFound();
}
