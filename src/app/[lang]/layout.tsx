import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { HtmlLangSync } from '@/components/layout/HtmlLangSync';
import { isValidLang, type Lang } from '@/lib/i18n';
import { getPublishedProducts } from '@/db/queries';
import { maybeApplyDynamicRedirect } from '@/lib/cms/redirects';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isValidLang(lang)) return {};
  return {
    alternates: {
      canonical: `https://ansor.studio/${lang}`,
      languages: {
        id: 'https://ansor.studio/id',
        en: 'https://ansor.studio/en',
      },
    },
  };
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isValidLang(lang)) {
    const hdrs = await headers();
    const pathname = hdrs.get('x-ansor-pathname') || `/${lang}`;
    await maybeApplyDynamicRedirect(pathname);
    notFound();
  }

  const publishedProducts = await getPublishedProducts(lang as Lang);

  return (
    <>
      <HtmlLangSync lang={lang as Lang} />
      <a className="skip-link" href="#main-content">
        {lang === 'id' ? 'Lewati ke konten utama' : 'Skip to main content'}
      </a>
      <SiteHeader lang={lang as Lang} productCount={publishedProducts.length} />
      <main id="main-content" className="main-content">
        {children}
      </main>
      <SiteFooter lang={lang as Lang} />
    </>
  );
}
