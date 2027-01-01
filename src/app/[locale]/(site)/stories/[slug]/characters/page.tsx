import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { StoriesQuoteFooter } from "@/components/stories/StoryLanguage";
import { CharactersGrid } from "@/components/stories/CharactersGrid";
import { getStoriesData, getStoryData, loc } from "@/lib/sanity/queries/stories";
import { storyPageMetadata } from "../../seo";

// Characters of a novel, on their own page reached from a small button
// in the novel hero. Language follows the site locale only. Characters
// are prepared in the dashboard with an Available / Coming soon status
// like chapters; coming-soon ones render as a question-mark card and
// their name, descriptions and image never reach the site.
export const dynamicParams = true;
export const revalidate = 60;

export async function generateStaticParams() {
  const data = await getStoriesData();
  return data.stories.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const { story } = await getStoryData(slug);
  if (!story) return {};
  const en = locale === "en";
  return storyPageMetadata({
    locale,
    path: `/stories/${slug}/characters`,
    title: en ? `${story.title.en} characters` : `شخصيات ${story.title.ar}`,
    description: en
      ? `Meet the characters of ${story.title.en}.`
      : `تعرف على شخصيات رواية ${story.title.ar}.`,
    image: story.cover || undefined,
  });
}

export default async function CharactersPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const en = locale === "en";
  const { story } = await getStoryData(slug);
  if (!story) notFound();
  const dir = en ? "ltr" : "rtl";

  return (
    <div dir={dir} className="stories-page bg-background text-foreground">
      <section className="mx-auto max-w-6xl px-5 pt-36 pb-24">
        <Link href={`/stories/${story.slug}`} className="text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300">
          {en ? `← Back to ${story.title.en}` : `← العودة إلى ${story.title.ar}`}
        </Link>
        <h1 className="mt-8 text-4xl font-extrabold stories-title leading-[1.55] md:text-5xl md:leading-[1.45]">
          {en ? (
            <>{story.title.en} <span className="text-amber-700 dark:text-amber-400">characters</span></>
          ) : (
            <>شخصيات <span className="text-amber-700 dark:text-amber-400">{loc(story.title, locale)}</span></>
          )}
        </h1>
        <div className="mt-10">
          <CharactersGrid characters={story.characters} locale={locale} />
        </div>
      </section>
      <StoriesQuoteFooter locale={locale} quote={story.quote} />
    </div>
  );
}
