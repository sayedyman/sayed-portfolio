import { Metadata } from 'next';
import { SITE_URL } from '@/config/site';
import { ABOUT_FAQ } from '@/config/faq';
import { JsonLd } from '@/components/seo/JsonLd';

export const metadata: Metadata = {
  title: 'About',
  description: 'Learn about Sayed Ayman Elghanam, a UI/UX & Product Designer blending sociology, human behavior, and strategy to craft intuitive digital experiences',
  alternates: {
    canonical: '/about',
  },
  openGraph: {
    title: 'About | Sayed Elghanam',
    description: 'Learn about Sayed Ayman Elghanam, a UI/UX Designer blending sociology, human behavior, and strategy to craft intuitive digital experiences',
    url: `${SITE_URL}/about`,
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: 'About | Sayed Elghanam',
    description: 'Learn about Sayed Ayman Elghanam, a UI/UX Designer blending sociology, human behavior, and strategy to craft intuitive digital experiences',
    images: ['/og-image.png'],
  }
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "@id": `${SITE_URL}/about#faq`,
          "mainEntity": ABOUT_FAQ.map((item) => ({
            "@type": "Question",
            "name": item.question,
            "acceptedAnswer": {
              "@type": "Answer",
              "text": item.answer,
            },
          })),
        }}
      />
      {children}
    </>
  );
}
