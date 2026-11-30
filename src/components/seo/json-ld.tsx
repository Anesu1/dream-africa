import { SITE_URL } from "@/lib/site";

// href is relative (e.g. "/safaris") — resolved against the real domain here
// so callers never have to know or repeat the production URL.
export function BreadcrumbJsonLd({ items }: { items: { label: string; href: string }[] }) {
  const siteUrl = SITE_URL;
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.label,
      item: `${siteUrl}${item.href}`,
    })),
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

// Upgraded from plain Organization to LocalBusiness now that a real address,
// phone number and production domain are confirmed (see conversation history —
// previously withheld specifically because those weren't verified yet).
// `sameAs` (Tripadvisor, SafariBookings, etc.) stays out until those profiles
// actually exist — same reasoning, just not resolved yet.
// Tells Google which name to show for the site in results. Deliberately no SearchAction:
// the site has no search page, and nothing here can make Google show sitelinks.
export function WebSiteJsonLd({ name }: { name: string }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name,
    url: `${SITE_URL}/`,
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

export function OrganizationJsonLd({
  name,
  description,
  address,
  telephone,
  email,
}: {
  name: string;
  description: string;
  address?: string;
  /** International format, e.g. "+263 71 633 7133". */
  telephone?: string;
  email?: string;
}) {
  const siteUrl = SITE_URL;
  const data = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name,
    description,
    areaServed: ["Victoria Falls", "Hwange", "Zambezi", "Zimbabwe"],
    ...(address ? { address } : {}),
    ...(telephone ? { telephone } : {}),
    ...(email ? { email } : {}),
    ...(siteUrl ? { url: siteUrl } : {}),
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

export function TravelAgencyJsonLd({ parentName }: { parentName: string }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: `${parentName} Safaris`,
    description:
      "Private guided safari expeditions through Victoria Falls, Hwange and the Zambezi — game drives, canoe trails, walking safaris and boutique camps.",
    areaServed: ["Victoria Falls", "Hwange National Park", "Zambezi", "Zimbabwe"],
    parentOrganization: { "@type": "Organization", name: parentName },
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

export function FaqJsonLd({ faqs }: { faqs: { question: string; answer: string }[] }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

export function ActivitiesJsonLd({ parentName }: { parentName: string }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: `${parentName} Activities`,
    description:
      "Victoria Falls adventure activities and tour bookings — bungee jumping, white-water rafting, jetboat, scenic flights, river cruises and cultural experiences.",
    areaServed: ["Victoria Falls", "Zambezi", "Zimbabwe"],
    parentOrganization: { "@type": "Organization", name: parentName },
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

// No Offer/price here deliberately — the page itself doesn't display a rate,
// so structured data shouldn't assert one either.
export function VehicleJsonLd({
  name,
  description,
  image,
  seatingCapacity,
}: {
  name: string;
  description: string;
  image: string;
  seatingCapacity?: string;
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Car",
    name,
    description,
    image,
    ...(seatingCapacity ? { vehicleSeatingCapacity: seatingCapacity } : {}),
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

// No Offer/price here deliberately — tour cards show "Message for rates," not
// a price, so structured data shouldn't assert one either.
export function TourJsonLd({
  name,
  description,
  image,
  url,
  providerName,
  steps,
}: {
  name: string;
  description: string;
  image: string;
  url: string;
  providerName: string;
  /** Itinerary stage titles, in order — the same stages shown on the page. */
  steps?: string[];
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name,
    description,
    image,
    url,
    provider: { "@type": "Organization", name: providerName, url: SITE_URL },
    ...(steps && steps.length > 0
      ? {
          itinerary: {
            "@type": "ItemList",
            itemListElement: steps.map((step, i) => ({ "@type": "ListItem", position: i + 1, name: step })),
          },
        }
      : {}),
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

// No Offer/price here deliberately, same reasoning as TourJsonLd — itineraries
// are a planning framework, not a fixed-price product.
export function ItineraryJsonLd({
  name,
  description,
  image,
  durationLabel,
  days,
}: {
  name: string;
  description: string;
  image: string;
  durationLabel: string;
  days: { rangeLabel: string; title: string }[];
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name,
    description,
    image,
    itinerary: {
      "@type": "ItemList",
      name: durationLabel,
      itemListElement: days.map((day, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: `${day.rangeLabel}: ${day.title}`,
      })),
    },
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

// Address and phone are the same site-settings values the footer and LocalBusiness data use.
// Description and areaServed only say what the rentals page itself says (Harare service isn't
// mentioned anywhere on the site, so it is no longer listed).
export function AutoRentalJsonLd({
  parentName,
  address,
  telephone,
}: {
  parentName: string;
  address?: string;
  telephone?: string;
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "AutoRental",
    name: "Eden Car Rental",
    url: `${SITE_URL}/car-rental-victoria-falls`,
    description:
      "Self-drive and chauffeured car hire in Victoria Falls, Zimbabwe: 4x4s, SUVs, a sedan and a 10-seat minibus, delivered to Victoria Falls Airport or your lodge.",
    areaServed: ["Victoria Falls", "Hwange", "Zimbabwe"],
    ...(address ? { address } : {}),
    ...(telephone ? { telephone: `+${telephone}` } : {}),
    parentOrganization: { "@type": "Organization", name: parentName, url: SITE_URL },
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

// Journal posts. Dates are the same ones the page shows ("Updated ...") and sends to Open Graph,
// and the publisher is the site's own business name from site settings.
export function ArticleJsonLd({
  headline,
  description,
  image,
  url,
  datePublished,
  dateModified,
  publisherName,
}: {
  headline: string;
  description: string;
  image: string;
  url: string;
  datePublished?: string;
  dateModified?: string;
  publisherName: string;
}) {
  const publisher = { "@type": "Organization", name: publisherName, url: SITE_URL };
  const data = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline,
    description,
    image,
    url,
    mainEntityOfPage: url,
    ...(datePublished ? { datePublished } : {}),
    ...(dateModified ? { dateModified } : {}),
    author: publisher,
    publisher,
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
