import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import PortableText from "@/components/ui/portable-text";
import MountReveal from "@/components/ui/mount-reveal";
import Reveal from "@/components/ui/reveal";
import BookingSection from "@/components/sections/booking-section";
import { ArticleJsonLd, BreadcrumbJsonLd } from "@/components/seo/json-ld";
import { SITE_URL } from "@/lib/site";
import { client } from "@/sanity/lib/client";
import { sanityFetch } from "@/sanity/lib/fetch";
import {
  JOURNAL_POST_BY_SLUG_QUERY,
  JOURNAL_POST_SLUGS_QUERY,
  JOURNAL_POSTS_QUERY,
  SITE_SETTINGS_QUERY,
} from "@/sanity/lib/queries";
import type { JournalPost, JournalPostSummary, SiteSettings } from "@/sanity/lib/types";

// Some posts carry a publishedAt earlier than the document itself existed. Never show a date before
// the post was really created, and base "Updated" on Sanity's own last-edit time.
function postDates(post: JournalPost) {
  const published = [post.publishedAt, post.createdAt].filter(Boolean).sort().at(-1) ?? post.publishedAt;
  const updated = [published, post.updatedAt].filter(Boolean).sort().at(-1) ?? published;
  return { published, updated };
}

// Words too common in post titles to say anything about the topic.
const STOP_WORDS = new Set(
  "a an and are at by do does for from how in is it of on or the to vs what when where which who why with you your victoria falls zimbabwe guide".split(" "),
);

function topicWords(post: JournalPostSummary) {
  return new Set(
    `${post.title} ${post.slug}`
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length > 2 && !STOP_WORDS.has(w))
      // Crossing into Botswana here means going to Chobe, so treat them as one topic.
      .map((w) => (w === "botswana" || w === "kasane" || w === "kazungula" ? "chobe" : w)),
  );
}

// Up to three other posts on the same subject: shared title words count most, the same category
// breaks ties, then the newest wins. Gives every post onward links instead of a dead end.
function relatedPosts(post: JournalPostSummary, all: JournalPostSummary[], count = 3) {
  const words = topicWords(post);
  return all
    .filter((p) => p.slug !== post.slug)
    .map((p, order) => {
      let shared = 0;
      for (const w of topicWords(p)) if (words.has(w)) shared++;
      return { p, order, score: shared * 2 + (p.category === post.category ? 1 : 0) };
    })
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, count)
    .map(({ p }) => p);
}

// Posts about Chobe or Hwange point readers to the matching guided trip. The one-line summaries
// repeat what those trip pages already say.
const TRIP_LINKS = [
  {
    match: /chobe|botswana|kasane/,
    href: "/safaris/chobe-day-trip",
    label: "Chobe day trip from Victoria Falls",
    note: "A full day across the border in Botswana, with a game drive and a river cruise in Chobe National Park, back at the Falls by evening.",
  },
  {
    match: /hwange/,
    href: "/safaris/hwange-big-five",
    label: "Hwange Big Five safari",
    note: "Three nights in Zimbabwe's largest reserve, if you would rather have a guide than drive the park yourself.",
  },
];

export async function generateStaticParams() {
  // Build-time only — runs outside any request scope, so it can't use sanityFetch
  // (which reads draftMode() via next/headers). Always fetches the published dataset.
  const slugs = await client.fetch<{ slug: string }[]>(JOURNAL_POST_SLUGS_QUERY);
  return slugs.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await sanityFetch<JournalPost | null>({ query: JOURNAL_POST_BY_SLUG_QUERY, params: { slug } });
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/journal/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: postDates(post).published,
      modifiedTime: postDates(post).updated,
      images: [{ url: post.image, width: 1200, height: 500, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [post.image],
    },
  };
}

export default async function JournalPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [post, allPosts, siteSettings] = await Promise.all([
    sanityFetch<JournalPost | null>({ query: JOURNAL_POST_BY_SLUG_QUERY, params: { slug } }),
    sanityFetch<JournalPostSummary[]>({ query: JOURNAL_POSTS_QUERY }),
    sanityFetch<SiteSettings>({ query: SITE_SETTINGS_QUERY }),
  ]);
  if (!post) notFound();

  const related = relatedPosts(post, allPosts ?? []);
  const topicText = `${post.title} ${post.slug}`.toLowerCase();
  const tripLink = TRIP_LINKS.find((t) => t.match.test(topicText) && post.primaryCta?.href !== t.href);
  const dates = postDates(post);

  const bookingDivision =
    post.category?.toLowerCase().includes("rental") || post.category?.toLowerCase().includes("car") || post.category?.toLowerCase().includes("4x4")
      ? "rentals"
      : post.category?.toLowerCase().includes("safari") || post.category?.toLowerCase().includes("chobe") || post.category?.toLowerCase().includes("hwange")
        ? "safaris"
        : post.category?.toLowerCase().includes("activit") || post.category?.toLowerCase().includes("boat") || post.category?.toLowerCase().includes("adven")
          ? "activities"
          : "general";

  const updatedLabel = new Date(dates.updated).toLocaleDateString("en-GB", { month: "long", year: "numeric" });

  return (
    <>
      <ArticleJsonLd
        headline={post.title}
        description={post.excerpt}
        image={post.image}
        url={`${SITE_URL}/journal/${post.slug}`}
        datePublished={dates.published}
        dateModified={dates.updated}
        publisherName={siteSettings.name}
      />
      <BreadcrumbJsonLd
        items={[{ label: "Home", href: "/" }, { label: "Journal", href: "/journal" }, { label: post.title, href: `/journal/${post.slug}` }]}
      />
      <article className="mx-auto max-w-[820px] px-6 py-28 sm:px-10 sm:py-40">
        <MountReveal className="mb-6 flex items-center gap-3">
          <Link href="/journal" className="text-[11px] uppercase tracking-[0.28em] text-gold hover:underline">
            Journal
          </Link>
          <span className="text-[11px] text-muted">/</span>
          <span className="text-[11px] uppercase tracking-[0.28em] text-muted">{post.category}</span>
        </MountReveal>
        <MountReveal>
          <h1
            className="m-0 mb-3 font-display font-semibold uppercase leading-[1.15] tracking-tight"
            style={{ fontSize: "clamp(26px, 4vw, 46px)" }}
          >
            {post.title}
          </h1>
        </MountReveal>
        <MountReveal delay={0.05} className="mb-10">
          <span className="text-xs uppercase tracking-[0.14em] text-muted">Updated {updatedLabel}</span>
        </MountReveal>
        {/* Above the fold, so it mounts visible straight away and loads first (it is usually the LCP image). */}
        <MountReveal delay={0.1} className="mb-12 overflow-hidden rounded-sm">
          <Image
            src={post.image}
            alt={post.title}
            width={1200}
            height={500}
            priority
            sizes="(min-width: 820px) 740px, 100vw"
            className="h-[360px] w-full object-cover sm:h-[460px]"
          />
        </MountReveal>
        <Reveal>
          <div className="max-w-2xl text-lg leading-relaxed text-muted text-pretty [&_p]:mb-6 [&_h2]:mb-4 [&_h2]:mt-10 [&_h2]:font-subheading [&_h2]:text-2xl [&_h2]:font-medium [&_h2]:text-ink">
            <PortableText value={post.body} />
          </div>
        </Reveal>

        {post.primaryCta && (
          <Reveal className="mt-12 rounded-sm border border-line bg-off-white p-6 sm:p-8">
            <Link
              href={post.primaryCta.href}
              className="inline-block rounded-full bg-gold px-7 py-3.5 text-center text-xs font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:bg-ink hover:text-paper"
            >
              {post.primaryCta.label}
            </Link>
          </Reveal>
        )}

        {tripLink && (
          <Reveal className="mt-12 rounded-sm border border-line p-6 sm:p-8">
            <p className="m-0 text-[15px] leading-relaxed text-muted">
              <Link href={tripLink.href} className="font-medium text-ink underline decoration-gold underline-offset-4 hover:text-gold">
                {tripLink.label}
              </Link>
              : {tripLink.note}
            </p>
          </Reveal>
        )}

        {related.length > 0 && (
          <Reveal className="mt-12">
            <h2 className="mb-5 font-subheading text-xl font-medium">Related reading</h2>
            <ul className="m-0 grid list-none gap-4 p-0">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link
                    href={`/journal/${r.slug}`}
                    className="group block rounded-sm border border-line p-4 transition-colors hover:border-gold"
                  >
                    <span className="block font-subheading text-base font-medium leading-snug group-hover:text-gold">{r.title}</span>
                    <span className="mt-1 block text-sm text-muted line-clamp-2">{r.excerpt}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        )}

        <Reveal className="mt-12 border-t border-line pt-8">
          <Link href="/journal" className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            ← Back to the Journal
          </Link>
        </Reveal>
      </article>

      <BookingSection
        division={bookingDivision}
        eyebrow="Plan Your Victoria Falls Adventure"
        headline={["Ready to start", "planning your trip?"]}
        body="Whether you need 4x4 vehicle rental, private safari game drives, or adrenaline activity bookings, our team is on the ground in Victoria Falls to confirm your itinerary."
      />
    </>
  );
}
