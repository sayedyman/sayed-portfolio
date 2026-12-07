import type { Metadata } from 'next';
import { localizedPageMetadata } from '../seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return localizedPageMetadata(locale, 'contact', '/contact');
}

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children;
}
