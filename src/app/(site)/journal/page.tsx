import type { Metadata } from "next";
import JournalListing from "@/components/sections/journal/listing";
import { sanityFetch } from "@/sanity/lib/fetch";
import { JOURNAL_POSTS_QUERY } from "@/sanity/lib/queries";
import type { JournalPostSummary } from "@/sanity/lib/types";

export const metadata: Metadata = {
  title: "Journal — Field Notes from Victoria Falls",
  description:
    "Victoria Falls travel guides: renting a car, self-driving to Hwange and Chobe, border crossings, activities and when to visit, written by our local team.",
  alternates: { canonical: "/journal" },
};

export default async function JournalPage() {
  const posts = await sanityFetch<JournalPostSummary[]>({ query: JOURNAL_POSTS_QUERY });
  return <JournalListing posts={posts} />;
}
