import type { PortableTextBlock } from "@portabletext/types";

export type CtaLink = { label: string; href: string };
export type NavLink = { label: string; href: string };
export type Milestone = { year: string; label: string };
export type StatItem = { value: number; label: string; suffix?: string; decimals?: number };
export type TestimonialItem = { quote: string; author: string; location: string };
export type FaqItem = { question: string; answer: string };
export type NamedImage = { name: string; description: string; image: string };
export type LodgeItem = { name: string; region: string; image: string };
export type RentalService = { title: string; description: string };

export type Brand = {
  name: string;
  tagline: string;
  logo: string;
  parentNote?: string;
};

export type SiteSettings = {
  name: string;
  tagline: string;
  address: string;
  founded: number;
  copyright: string;
  whatsapp: string;
  phone?: string;
  email?: string;
  brandSafaris: Brand;
  brandRentals: Brand;
  navLinks: NavLink[];
  footerSafarisLinks: NavLink[];
  footerRentalsLinks: NavLink[];
  trustIndicators: string[];
};

export type ExperienceCard = {
  key: "safaris" | "rentals";
  label: string;
  title: string;
  description: string;
  image: string;
  cta: string;
  href: string;
};

export type HomePage = {
  eyebrow: string;
  headline: [string, string];
  sub: string;
  primaryCta: CtaLink;
  secondaryCta: CtaLink;
  image: string;
  whoWeAre: {
    eyebrow: string;
    heading: [string, string];
    body: string;
    image: string;
    milestones: Milestone[];
  };
  experiences: [ExperienceCard, ExperienceCard];
  stats: StatItem[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
};

export type SafariPageSettings = {
  heroEyebrow: string;
  heroTitle: string;
  heroDescription: string;
  heroImage: string;
  destinations: NamedImage[];
  lodges: LodgeItem[];
};

export type RentalsPageSettings = {
  heroEyebrow: string;
  heroTitle: string;
  heroDescription: string;
  heroImage: string;
  rentalServices: RentalService[];
  rentalFaqs?: FaqItem[];
  relatedJournalPosts?: RelatedJournalPost[];
};

export type ActivityItem = { label: string; note?: string; href?: string };
export type ActivityCategory = { title: string; items: ActivityItem[] };
export type ComboPackage = { title: string; description: string; checklist?: string[] };
export type PackageTier = { tier: string; title: string; productCount?: string; included: string };

export type ActivitiesPageSettings = {
  heroEyebrow: string;
  heroTitle: string;
  heroDescription: string;
  heroImage: string;
  specialCombos: ComboPackage[];
  packageTiers: PackageTier[];
  categories: ActivityCategory[];
  disclaimer?: string;
  relatedJournalPosts?: RelatedJournalPost[];
};

export type RelatedJournalPost = { slug: string; title: string; excerpt: string; image: string };

export type Tour = {
  slug: string;
  category: string;
  duration: string;
  title: string;
  description: string;
  image: string;
  imageAlt?: string;
  highlights: string[];
  summary?: { label: string; value: string }[];
  itinerarySteps?: ItineraryDay[];
  faqs?: FaqItem[];
  relatedJournalPosts?: RelatedJournalPost[];
};

export type Vehicle = {
  slug: string;
  category: "SUV" | "4x4" | "Executive";
  name: string;
  subtitle: string;
  description?: string;
  image: string;
  specs: { label: string; value: string }[];
  faqs?: FaqItem[];
  relatedJournalPosts?: RelatedJournalPost[];
};

export type JournalPostSummary = {
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  image: string;
};

export type JournalPost = JournalPostSummary & {
  body: PortableTextBlock[];
  primaryCta?: CtaLink;
  publishedAt: string;
  /** Sanity system fields: when the document was really created and last edited. */
  createdAt?: string;
  updatedAt?: string;
};

export type ItineraryDay = { rangeLabel: string; title: string; description: string; link?: CtaLink };

export type ItinerarySummary = {
  slug: string;
  title: string;
  durationLabel: string;
  summary: string;
  heroImage: string;
};

export type ItineraryPage = ItinerarySummary & {
  metaDescription: string;
  heroEyebrow: string;
  heroTitle: string;
  heroDescription: string;
  idealFor?: string[];
  days: ItineraryDay[];
  relatedJournalPosts?: RelatedJournalPost[];
};
