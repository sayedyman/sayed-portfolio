import { getAllArticles } from '@/lib/sanity/queries'
import { ArticlesClient } from './ArticlesClient'
import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server';
import { localizedPageMetadata } from '../seo'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return localizedPageMetadata(locale, 'articles', '/articles');
}

export const revalidate = 60

export default async function ArticlesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articles = await getAllArticles()
  
  if (process.env.NODE_ENV !== 'production') {
    if (articles.length === 0) {
      console.log('[Debug] No published articles found. Verify native publish state and editorial status filtering in Sanity Studio.')
    } else {
      console.log(`[Debug] Fetched ${articles.length} article(s).`)
    }
  }

  return <ArticlesClient articles={articles} />
}
